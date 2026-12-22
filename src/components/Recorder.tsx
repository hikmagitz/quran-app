import { useEffect, useRef, useState } from 'react'
import { useT } from '../lib/i18n'
import { player } from '../lib/player'
import { Icon } from './Icon'

/** Lets the user record a recitation and hear it back. The audio stays in memory. */
export function Recorder() {
  const { t } = useT()
  const [url, setUrl] = useState<string | null>(null)
  const [on, setOn] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const rec = useRef<MediaRecorder | null>(null)
  const gone = useRef(false)

  useEffect(() => {
    gone.current = false
    return () => { gone.current = true; rec.current?.stream.getTracks().forEach((x) => x.stop()) }
  }, [])
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])

  const start = async () => {
    setBlocked(false)
    player.stop()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (gone.current) return stream.getTracks().forEach((x) => x.stop())
      const r = new MediaRecorder(stream)
      const parts: Blob[] = []
      r.ondataavailable = (e) => parts.push(e.data)
      r.onstop = () => {
        stream.getTracks().forEach((x) => x.stop())
        if (!gone.current) { setUrl(URL.createObjectURL(new Blob(parts, { type: r.mimeType }))); setOn(false) }
      }
      rec.current = r
      r.start()
      setOn(true)
    } catch { setBlocked(true) }
  }

  return (
    <div className="recorder">
      <button type="button" className={on ? 'btn recording' : 'btn'} onClick={() => (on ? rec.current?.stop() : void start())}><Icon name="mic" />{t(on ? 'stopRecord' : 'record')}</button>
      {url && !on && <audio controls src={url} />}
      <small className={blocked ? 'bad' : 'muted'} role={blocked ? 'alert' : undefined}>{t(blocked ? 'micError' : 'recordNote')}</small>
    </div>
  )
}
