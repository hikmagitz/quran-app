import { useEffect } from 'react'
import { dayKey } from './hifz'
import { player } from './player'
import { getState, logDay } from './store'

/** Seconds in the reader that make a day count towards the streak. */
export const ENOUGH = 60
/** Without a touch, scroll or key for this long, nobody is reading any more. */
const AWAY = 180
const STEP = 5

/** Adds up time spent reading per day. `tick` returns true once, when the day has enough. */
export class ReadingDay {
  private day = ''
  private seconds = 0
  tick(day: string, seconds: number) {
    if (day !== this.day) { this.day = day; this.seconds = 0 }
    const before = this.seconds
    this.seconds += seconds
    return before < ENOUGH && this.seconds >= ENOUGH
  }
}
// Kept across surahs and pages, so turning a page does not start over.
const reading = new ReadingDay()

/** While the reader is open, counts the day once someone has read or listened for a minute. */
export function useReading() {
  useEffect(() => {
    let active = Date.now()
    const touch = () => { active = Date.now() }
    const signs = ['scroll', 'pointerdown', 'pointermove', 'keydown'] as const
    for (const e of signs) window.addEventListener(e, touch, { passive: true })
    const timer = setInterval(() => {
      const here = !document.hidden && Date.now() - active < AWAY * 1000
      if (!here && player.get().status !== 'playing') return
      const today = dayKey()
      if (reading.tick(today, STEP) && !getState().log[today]) logDay(today, {})
    }, STEP * 1000)
    return () => { clearInterval(timer); for (const e of signs) window.removeEventListener(e, touch) }
  }, [])
}
