// Builds public/data/cities.json, the places the Prayer tab can search, most populous first.
//   node scripts/build-cities.mjs
// Cities come from GeoNames (CC BY 4.0) via all-the-cities, time zones from tz-lookup, and the French
// and Arabic names of the main cities from Unicode CLDR, completed by the list below.
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const cities = require('all-the-cities')
const zoneAt = require('tz-lookup')

/** [GeoNames name, country, French, Arabic, other spellings] */
const NAMES = [
  ['Mecca', 'SA', 'La Mecque', 'مكة المكرمة', 'Makkah'], ['Medina', 'SA', 'Médine', 'المدينة المنورة', 'Madinah'],
  ['Jeddah', 'SA', 'Djeddah', 'جدة'], ['Jerusalem', 'IL', 'Jérusalem', 'القدس', 'Al-Quds'],
  ['Oran', 'DZ', 'Oran', 'وهران'], ['Constantine', 'DZ', 'Constantine', 'قسنطينة'], ['Annaba', 'DZ', 'Annaba', 'عنابة'],
  ['Blida', 'DZ', 'Blida', 'البليدة'], ['Batna', 'DZ', 'Batna', 'باتنة'], ['Sétif', 'DZ', 'Sétif', 'سطيف'],
  ['Tlemcen', 'DZ', 'Tlemcen', 'تلمسان'], ['Bejaïa', 'DZ', 'Béjaïa', 'بجاية'], ['Mostaganem', 'DZ', 'Mostaganem', 'مستغانم'],
  ['Sidi Bel Abbès', 'DZ', 'Sidi Bel Abbès', 'سيدي بلعباس'], ['Biskra', 'DZ', 'Biskra', 'بسكرة'], ['Ouargla', 'DZ', 'Ouargla', 'ورقلة'],
  ['Rabat', 'MA', 'Rabat', 'الرباط'], ['Marrakesh', 'MA', 'Marrakech', 'مراكش'], ['Fès', 'MA', 'Fès', 'فاس'],
  ['Tangier', 'MA', 'Tanger', 'طنجة'], ['Agadir', 'MA', 'Agadir', 'أكادير'], ['Meknès', 'MA', 'Meknès', 'مكناس'],
  ['Oujda-Angad', 'MA', 'Oujda', 'وجدة'], ['Sfax', 'TN', 'Sfax', 'صفاقس'], ['Sousse', 'TN', 'Sousse', 'سوسة'],
  ['Alexandria', 'EG', 'Alexandrie', 'الإسكندرية'], ['Marseille', 'FR', 'Marseille', 'مرسيليا'], ['Lyon', 'FR', 'Lyon', 'ليون'],
  ['Toulouse', 'FR', 'Toulouse', 'تولوز'], ['Lille', 'FR', 'Lille', 'ليل'], ['Strasbourg', 'FR', 'Strasbourg', 'ستراسبورغ'],
  ['Nice', 'FR', 'Nice', 'نيس'], ['Bordeaux', 'FR', 'Bordeaux', 'بوردو'], ['Nantes', 'FR', 'Nantes', 'نانت'], ['Montpellier', 'FR', 'Montpellier', 'مونبلييه'],
  ['Genève', 'CH', 'Genève', 'جنيف'], ['Montréal', 'CA', 'Montréal', 'مونتريال'], ['Barcelona', 'ES', 'Barcelone', 'برشلونة'], ['Aleppo', 'SY', 'Alep', 'حلب'],
]
const named = new Map(NAMES.map(([n, c, fr, ar, also]) => [`${n}|${c}`, [fr, ar, also]]))

// CLDR names the main city of each time zone.
const exemplar = (lang) => {
  const out = {}
  const walk = (node, path) => {
    for (const [k, v] of Object.entries(node)) {
      if (k === 'exemplarCity') out[path.join('/')] = v
      else if (v && typeof v === 'object') walk(v, [...path, k])
    }
  }
  const file = require.resolve(`cldr-dates-full/main/${lang}/timeZoneNames.json`)
  walk(JSON.parse(readFileSync(file, 'utf8')).main[lang].dates.timeZoneNames.zone, [])
  return out
}
const [fr, ar] = [exemplar('fr'), exemplar('ar')]
const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const zones = [], zoneIndex = new Map(), usedZone = new Set(), found = new Set()

const rows = cities
  // PPLX is a district of a city; the city itself is listed too.
  .filter((c) => c.population >= 15000 && c.featureCode !== 'PPLX')
  .sort((a, b) => b.population - a.population)
  .map((c) => {
    const [lon, lat] = c.loc.coordinates
    const zone = zoneAt(lat, lon)
    if (!zoneIndex.has(zone)) { zoneIndex.set(zone, zones.length); zones.push(zone) }
    const row = [c.name, c.country, +lat.toFixed(2), +lon.toFixed(2), zoneIndex.get(zone)]
    const own = named.get(`${c.name}|${c.country}`)
    const main = !usedZone.has(zone) && plain(zone.split('/').pop().replace(/_/g, ' ')) === plain(c.name)
    if (own && !found.has(own)) { found.add(own); row.push(own[0], own[1]); if (own[2]) row.push(own[2]) }
    else if (main && ar[zone]) { usedZone.add(zone); row.push(fr[zone] ?? c.name, ar[zone]) }
    return row
  })

writeFileSync(new URL('../public/data/cities.json', import.meta.url), JSON.stringify({ zones, cities: rows }))
console.log(rows.length, 'cities,', rows.filter((r) => r.length > 5).length, 'with French and Arabic names')
console.log('no match:', [...named].filter(([, v]) => !found.has(v)).map(([k]) => k).join(', '))
