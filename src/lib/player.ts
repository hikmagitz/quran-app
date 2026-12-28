import { useSyncExternalStore } from 'react'
import { onPhone, source } from './downloads'
import { audioUrl, loadTimings, type Quran } from './quran'
import { getState } from './store'

export interface PlayerState {
  status: 'idle' | 'loading' | 'playing' | 'paused' | 'waiting' | 'error'
  /** Verse being recited, or about to be while the basmala plays. */
  verse: number
  basmala: boolean
  /** Words being recited, as [first, end). */
  words: readonly [number, number] | null
  from: number
  to: number
  loop: boolean
  /** Only these words of a single verse are played, as [first, end). */
  clip: readonly [number, number] | null
  /** Which repetition of the verse this is, from 1. */
  pass: number
}

const idle: PlayerState = { status: 'idle', verse: -1, basmala: false, words: null, from: 0, to: 0, loop: false, clip: null, pass: 1 }

/** The stretch of a verse's audio that holds the words [first, end), or null when it is not known. */
export function clipSpan(segments: number[], [first, end]: readonly [number, number]): [number, number] | null {
  let from = Infinity, to = -1
  for (let k = 0; k < segments.length; k += 4) if (segments[k] < end && segments[k + 1] > first) {
    from = Math.min(from, segments[k + 2])
    to = Math.max(to, segments[k + 3])
  }
  return to < 0 ? null : [from, to]
}

class Player {
  private state = idle
  private listeners = new Set<() => void>()
  private audio: HTMLAudioElement | null = null
  /** The address of a downloaded verse, held in memory until the next one. */
  private copy = ''
  private preload: HTMLAudioElement | null = null
  private quran!: Quran
  private timer = 0
  private frame = 0
  private segments: number[] = []
  /** Start and end of the clip in milliseconds. */
  private span: [number, number] | null = null
  /** Raised whenever playback moves, so late callbacks from the old position do nothing. */
  private turn = 0

  init(q: Quran) { this.quran = q }
  get = () => this.state
  subscribe = (l: () => void) => { this.listeners.add(l); return () => { this.listeners.delete(l) } }
  private set(p: Partial<PlayerState>) { this.state = { ...this.state, ...p }; this.listeners.forEach((l) => l()) }

  play(from: number, to: number, opts: { loop?: boolean; start?: number; clip?: [number, number] } = {}) {
    this.set({ from, to, loop: opts.loop ?? false, clip: opts.clip ?? null })
    this.go(opts.start ?? from, 1, true)
  }

  toggle() {
    const { status, verse, pass } = this.state
    if (status === 'playing' || status === 'loading') { this.audio?.pause(); this.set({ status: 'paused' }) }
    else if (status === 'waiting') { clearTimeout(this.timer); this.advance() }
    else if (status === 'paused') { this.start() }
    else if (status === 'error') this.go(verse, pass, false)
  }
  skip(by: 1 | -1) {
    const { verse, from, to } = this.state
    this.go(Math.min(to, Math.max(from, verse + by)), 1, false)
  }
  toggleLoop() { this.set({ loop: !this.state.loop }) }
  stop() { this.halt(); this.set(idle) }
  /** Applies a change of reciter to the verse now playing. */
  reload() { if (this.state.status === 'playing' || this.state.status === 'loading' || this.state.status === 'waiting') this.go(this.state.verse, this.state.pass, false); else if (this.state.status !== 'idle') this.stop() }
  setRate(rate: number) { if (this.audio) this.audio.playbackRate = rate }

  private halt() {
    this.turn++
    clearTimeout(this.timer)
    cancelAnimationFrame(this.frame)
    this.audio?.pause()
  }

  private go(verse: number, pass: number, allowBasmala: boolean) {
    this.halt()
    const turn = this.turn
    const s = this.quran.surahOf(verse)
    const ayah = this.quran.ayahOf(verse)
    const { clip } = this.state
    const basmala = !clip && allowBasmala && pass === 1 && ayah === 1 && s.id !== 1 && s.id !== 9
    const { reciter } = getState()
    this.segments = []
    this.span = null
    this.set({ verse, pass, basmala, words: null })
    const timed = basmala ? null : loadTimings(reciter).then((t) => { if (turn === this.turn) this.segments = t[verse] ?? [] })

    const audio = (this.audio ??= new Audio())
    const from = basmala ? source(reciter, 1, 1) : source(reciter, s.id, ayah)
    audio.onended = () => { if (turn === this.turn) this.ended() }
    audio.onerror = () => { if (turn === this.turn) { cancelAnimationFrame(this.frame); this.set({ status: 'error', words: null }) } }
    audio.onplaying = () => { if (turn === this.turn) { this.set({ status: 'playing' }); this.track(turn) } }
    const load = (url: string) => {
      if (this.copy) URL.revokeObjectURL(this.copy)
      this.copy = url.startsWith('blob:') ? url : ''
      audio.src = url
    }
    const begin = () => {
      if (!clip) return this.start()
      void timed!.then(() => {
        if (turn !== this.turn) return
        // Without timings for this verse, the whole verse plays.
        this.span = clipSpan(this.segments, clip)
        const seek = () => { if (turn === this.turn && this.span) audio.currentTime = this.span[0] / 1000 }
        // Safari ignores a seek made before it knows the length of the file.
        if (audio.readyState >= 1) seek()
        else audio.addEventListener('loadedmetadata', seek, { once: true })
        if (this.state.status === 'loading') this.start()
      })
    }
    this.set({ status: 'loading' })
    // Without a wait here, browsers see that the person's tap started the sound.
    if (typeof from === 'string') { load(from); begin() }
    else {
      void from.then((url) => {
        if (turn !== this.turn) { if (url.startsWith('blob:')) URL.revokeObjectURL(url); return }
        load(url)
        // The person may have pressed pause meanwhile.
        if (clip || this.state.status === 'loading') begin()
      })
    }

    if (verse < this.state.to) {
      const n = verse + 1
      const surah = this.quran.surahOf(n).id
      if (!onPhone(reciter, surah)) {
        this.preload ??= new Audio()
        this.preload.preload = 'auto'
        this.preload.src = audioUrl(reciter, surah, this.quran.ayahOf(n))
      }
    }
  }

  private start() {
    const turn = this.turn
    const audio = this.audio!
    this.set({ status: 'loading' })
    audio.play().then(() => { audio.playbackRate = getState().rate }).catch((e: DOMException) => {
      // AbortError only means playback was paused or moved on before it began.
      if (turn === this.turn && e.name !== 'AbortError') this.set({ status: 'error', words: null })
    })
  }

  private track(turn: number) {
    cancelAnimationFrame(this.frame)
    const tick = () => {
      if (turn !== this.turn || this.state.status !== 'playing') return
      const t = this.audio!.currentTime * 1000
      if (this.span && t >= this.span[1]) { this.audio!.pause(); return this.ended() }
      const seg = this.segments
      let hit: [number, number] | null = null
      for (let k = 0; k < seg.length; k += 4) if (t >= seg[k + 2] && t < seg[k + 3]) { hit = [seg[k], seg[k + 1]]; break }
      const now = this.state.words
      // Between two words keep the last one lit instead of flickering.
      if (hit && (now?.[0] !== hit[0] || now?.[1] !== hit[1])) this.set({ words: hit })
      this.frame = requestAnimationFrame(tick)
    }
    tick()
  }

  private ended() {
    cancelAnimationFrame(this.frame)
    if (this.state.basmala) return this.go(this.state.verse, 1, false)
    const { echo } = getState()
    if (!echo) return this.advance()
    this.set({ status: 'waiting', words: null })
    const audio = this.audio!
    const length = this.span ? this.span[1] - this.span[0] : audio.duration * 1000
    this.timer = window.setTimeout(() => this.advance(), length / audio.playbackRate + 700)
  }

  private advance() {
    const { verse, pass, to, from, loop } = this.state
    if (pass < getState().repeat) this.go(verse, pass + 1, false)
    else if (verse < to) this.go(verse + 1, 1, true)
    else if (loop) this.go(from, 1, false)
    else this.stop()
  }
}

export const player = new Player()
export const usePlayer = () => useSyncExternalStore(player.subscribe, player.get)
