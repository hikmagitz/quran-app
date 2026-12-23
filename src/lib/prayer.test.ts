import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { dayAt, findCities, methodFor, nearestCity, nextPrayer, prayerDay, readCities, TIMES, type Place } from './prayer'
import { parseState } from './store'

const cities = readCities(JSON.parse(readFileSync('public/data/cities.json', 'utf8')))
const city = (name: string): Place => findCities(cities, name)[0]
const auto = { method: 'auto', asr: 'standard' } as const
const clock = (p: Place, d: Date) => new Intl.DateTimeFormat('en-GB', { timeZone: p.zone, hour: '2-digit', minute: '2-digit' }).format(d)
const list = (p: Place, day: string, s: Parameters<typeof prayerDay>[1] = auto) => { const t = prayerDay(p, s, day); return TIMES.map((n) => clock(p, t[n])).join(' ') }

describe('prayer times', () => {
  // Published for wilaya 16 with the method of Algeria's Ministry of Religious Affairs (salat.lamacta.com).
  it.each([
    ['2026-12-01', '06:10 07:41 12:37 15:13 17:32 18:58'],
    ['2026-12-15', '06:20 07:53 12:43 15:15 17:33 19:00'],
    ['2026-12-23', '06:24 07:57 12:47 15:18 17:36 19:04'],
  ])('match the Algiers timetable on %s', (day, times) => expect(list(city('Alger'), day)).toBe(times))
  // Published for Paris at 12 degrees (calendriersolaire.com).
  it('match a Paris timetable', () => expect(list(city('Paris'), '2026-12-22')).toBe('07:24 08:42 12:50 14:40 16:57 18:14'))

  it('put Asr later for the Hanafi school', () => {
    const p = city('Karachi')
    expect(prayerDay(p, { ...auto, asr: 'hanafi' }, '2026-06-01').asr.getTime()).toBeGreaterThan(prayerDay(p, auto, '2026-06-01').asr.getTime())
  })
  it('delay Isha in Makkah during Ramadan', () => {
    const gap = (day: string) => { const t = prayerDay(city('Makkah'), auto, day); return (t.isha.getTime() - t.maghrib.getTime()) / 60000 }
    expect(gap('2026-12-23')).toBe(90)
    expect(gap('2026-03-01')).toBe(120)
  })
  it('stay in order all year, even in the far north', () => {
    for (const name of ['Alger', 'Paris', 'London', 'Oslo', 'Tromsø', 'Jakarta']) for (let i = 0; i < 365; i += 5) {
      const t = prayerDay(city(name), auto, new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10))
      for (let k = 0; k < TIMES.length; k++) {
        expect(t[TIMES[k]].getTime(), `${name} ${TIMES[k]} day ${i}`).not.toBeNaN()
        if (k) expect(t[TIMES[k]].getTime(), `${name} ${TIMES[k]} day ${i}`).toBeGreaterThan(t[TIMES[k - 1]].getTime())
      }
    }
  })
})

describe('next prayer', () => {
  const p = city('Alger')
  it('skips sunrise', () => expect(nextPrayer(p, auto, new Date('2026-12-23T06:00:00Z')).name).toBe('dhuhr'))
  it('moves to Fajr of the next day after Isha', () => expect(nextPrayer(p, auto, new Date('2026-12-23T19:00:00Z'))).toMatchObject({ name: 'fajr', day: '2026-12-24' }))
  it('uses the day at the place', () => expect(dayAt('Asia/Tokyo', new Date('2026-12-23T20:00:00Z'))).toBe('2026-12-24'))
})

describe('places', () => {
  it('are found in English, French and Arabic', () => {
    for (const x of ['Algiers', 'alger', 'الجزائر', 'جزائر']) expect(city(x).names[0], x).toBe('Algiers')
    for (const x of ['Mecca', 'Makkah', 'la mecque', 'مكه']) expect(city(x).names[0], x).toBe('Mecca')
    expect(findCities(cities, '  ')).toEqual([])
    expect(findCities(cities, 'zzzzzz')).toEqual([])
  })
  it('name a position after the nearest city', () => expect(nearestCity(cities, 36.75, 3.05).country).toBe('DZ'))
  it('choose the method of the country', () => expect(['DZ', 'FR', 'BE'].map(methodFor)).toEqual(['algeria', 'france', 'mwl']))
  it('are restored from saved data only when valid', () => {
    const place = city('Paris')
    expect(parseState({ prayer: { place, method: 'france', asr: 'hanafi' } }).prayer).toEqual({ place, method: 'france', asr: 'hanafi' })
    expect(parseState({ prayer: { place: { ...place, zone: 'No/Where' }, method: 'x' } }).prayer).toEqual({ place: null, method: 'auto', asr: 'standard' })
    expect(parseState({}).prayer.place).toBeNull()
  })
})
