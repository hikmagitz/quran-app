import { CalculationMethod, CalculationParameters, Coordinates, HighLatitudeRule, Madhab, PrayerTimes } from 'adhan'
import { addDays } from './hifz'

export interface Place {
  /** English (GeoNames), French and Arabic. */
  names: [string, string, string]
  country: string
  lat: number
  lon: number
  zone: string
}
export const TIMES = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const
export type Time = (typeof TIMES)[number]

const angles = (fajr: number, isha: number, minutes: Partial<Record<Time, number>> = {}) => {
  const p = new CalculationParameters('Other', fajr, isha)
  Object.assign(p.methodAdjustments, minutes)
  return p
}

/** Each authority's sun angles and safety minutes, and the countries where the app picks it by itself. */
const METHODS = {
  mwl: { params: CalculationMethod.MuslimWorldLeague, countries: '' },
  algeria: { params: () => angles(18, 17), countries: 'DZ' },
  morocco: { params: () => angles(19, 17, { dhuhr: 5, maghrib: 2 }), countries: 'MA EH' },
  tunisia: { params: () => angles(18, 18, { dhuhr: 7, maghrib: 2 }), countries: 'TN' },
  france: { params: () => angles(12, 12, { dhuhr: 1 }), countries: 'FR' },
  egypt: { params: CalculationMethod.Egyptian, countries: 'EG SD LY SY LB IQ' },
  makkah: { params: CalculationMethod.UmmAlQura, countries: 'SA YE BH' },
  karachi: { params: CalculationMethod.Karachi, countries: 'PK IN BD AF LK NP JO PS' },
  turkey: { params: CalculationMethod.Turkey, countries: 'TR' },
  dubai: { params: CalculationMethod.Dubai, countries: 'AE' },
  kuwait: { params: CalculationMethod.Kuwait, countries: 'KW' },
  qatar: { params: CalculationMethod.Qatar, countries: 'QA' },
  singapore: { params: CalculationMethod.Singapore, countries: 'SG MY ID BN' },
  isna: { params: CalculationMethod.NorthAmerica, countries: 'US CA' },
  moonsighting: { params: CalculationMethod.MoonsightingCommittee, countries: 'GB IE' },
}
export type Method = keyof typeof METHODS
export const METHOD_IDS = Object.keys(METHODS) as Method[]
export const methodFor = (country: string): Method => METHOD_IDS.find((m) => METHODS[m].countries.split(' ').includes(country)) ?? 'mwl'

export interface PrayerSettings { place: Place | null; method: Method | 'auto'; asr: 'standard' | 'hanafi' }

const isRamadan = (year: number, month: number, date: number) =>
  new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { month: 'numeric' }).format(new Date(year, month - 1, date)) === '9'

/** The six times of one calendar day (YYYY-MM-DD) at the place. */
export function prayerDay(place: Place, { method, asr }: Pick<PrayerSettings, 'method' | 'asr'>, day: string): Record<Time, Date> {
  const [y, m, d] = day.split('-').map(Number)
  const id = method === 'auto' ? methodFor(place.country) : method
  const params = METHODS[id].params()
  params.madhab = asr === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi
  // Far north, summer twilight never ends. France's 12 degrees are always reached there, so they stay exact.
  params.highLatitudeRule = id === 'france' ? HighLatitudeRule.MiddleOfTheNight : HighLatitudeRule.recommended(new Coordinates(place.lat, place.lon))
  // Umm al-Qura delays Isha by half an hour in Ramadan.
  if (id === 'makkah' && isRamadan(y, m, d)) params.adjustments.isha = 30
  const at = (lat: number) => {
    const t = new PrayerTimes(new Coordinates(lat, place.lon), new Date(y, m - 1, d), params)
    return { fajr: t.fajr, sunrise: t.sunrise, dhuhr: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha }
  }
  const times = at(place.lat)
  // Where the sun stays up or down, follow the nearest latitude that still has a day and a night.
  const ordered = TIMES.every((n, i) => (i ? times[n] > times[TIMES[i - 1]] : times[n].getTime() > 0))
  return ordered ? times : at(Math.sign(place.lat) * 65)
}

/** The calendar day at the place, which can differ from the device's. */
export const dayAt = (zone: string, now: Date) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-gregory-nu-latn', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now).map((p) => [p.type, p.value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

export function nextPrayer(place: Place, settings: Pick<PrayerSettings, 'method' | 'asr'>, now: Date): { name: Time; at: Date; day: string } {
  const today = dayAt(place.zone, now)
  // Northern summers can put yesterday's Isha after midnight.
  for (const day of [addDays(today, -1), today, addDays(today, 1)]) {
    const times = prayerDay(place, settings, day)
    for (const name of TIMES) if (name !== 'sunrise' && times[name] > now) return { name, at: times[name], day }
  }
  throw new Error('no prayer within a day')
}

const isZone = (z: unknown) => { try { new Intl.DateTimeFormat('en', { timeZone: z as string }); return typeof z === 'string' } catch { return false } }
const within = (x: unknown, max: number) => typeof x === 'number' && Math.abs(x) <= max
export const isPlace = (p: any): p is Place =>
  !!p && Array.isArray(p.names) && p.names.length === 3 && p.names.every((n: unknown) => typeof n === 'string')
  && typeof p.country === 'string' && /^[A-Z]{2}$/.test(p.country) && within(p.lat, 90) && within(p.lon, 180) && isZone(p.zone)

// Cities, loaded only when choosing a place.

/** [name, country, latitude, longitude, zone index, French, Arabic, other spelling] */
type Row = [string, string, number, number, number, string?, string?, string?]
export interface Cities { places: Place[]; keys: string[] }

/** Ignores accents, case, hyphens, and the Arabic article and letter variants people leave out. */
export const searchKey = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[’'`ʼ]/g, '').replace(/[-\s]+/g, ' ').replace(/(^| )ال/g, '$1').trim()

export const readCities = (raw: { zones: string[]; cities: Row[] }): Cities => ({
  places: raw.cities.map(([name, country, lat, lon, zone, fr, ar]) => ({ names: [name, fr ?? name, ar ?? name], country, lat, lon, zone: raw.zones[zone] })),
  // Every spelling starts after a line break, so a search can tell a beginning from a middle.
  keys: raw.cities.map(([name, , , , , ...other]) => [name, ...other].map((x) => `\n${searchKey(x ?? '')}`).join('')),
})

let cities: Promise<Cities> | undefined
export const loadCities = () => (cities ??= fetch('./data/cities.json')
  .then((r) => { if (!r.ok) throw new Error(`cities ${r.status}`); return r.json() }).then(readCities)
  .catch((e) => { cities = undefined; throw e }))

/** Names that begin with the text first, then names with a later word that does; larger cities first. */
export function findCities({ places, keys }: Cities, text: string, max = 8): Place[] {
  const key = searchKey(text)
  if (!key) return []
  const starts: Place[] = [], inside: Place[] = []
  for (let i = 0; i < keys.length && starts.length < max; i++) {
    if (keys[i].includes(`\n${key}`)) starts.push(places[i])
    else if (inside.length < max && keys[i].includes(` ${key}`)) inside.push(places[i])
  }
  return [...starts, ...inside].slice(0, max)
}

export function nearestCity({ places }: Cities, lat: number, lon: number): Place {
  const rad = Math.PI / 180, cos = Math.cos(lat * rad)
  let best = places[0], least = Infinity
  for (const p of places) {
    const x = (((p.lon - lon + 540) % 360) - 180) * cos, y = p.lat - lat
    if (x * x + y * y < least) { least = x * x + y * y; best = p }
  }
  return best
}

/** Where the device is: its own position and clock, named after the nearest city. */
export async function locate(): Promise<Place> {
  const position = await new Promise<GeolocationPosition>((ok, no) => {
    if (!navigator.geolocation) { no(new Error('no geolocation')); return }
    navigator.geolocation.getCurrentPosition(ok, no, { timeout: 15000, maximumAge: 600000 })
  })
  // Two decimals, about a kilometre, is all the times need.
  const lat = +position.coords.latitude.toFixed(2), lon = +position.coords.longitude.toFixed(2)
  const city = nearestCity(await loadCities(), lat, lon)
  return { ...city, lat, lon, zone: Intl.DateTimeFormat().resolvedOptions().timeZone || city.zone }
}
