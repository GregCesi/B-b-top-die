/**
 * build-dataset.ts
 * Fetches data from ACNHAPI (alexislours/ACNHAPI on GitHub), transforms into
 * the slim runtime format, and downloads all 200 icons.
 *
 * Usage: npx tsx scripts/build-dataset.ts [--no-icons]
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')

const ACNHAPI_BASE =
  'https://raw.githubusercontent.com/alexislours/ACNHAPI/master'

// ---------------------------------------------------------------------------
// ACNHAPI raw types
// ---------------------------------------------------------------------------

interface AcnhAvailability {
  'month-northern': string
  'month-southern': string
  time: string
  isAllDay: boolean
  isAllYear: boolean
  location: string
  rarity: string
  'month-array-northern': number[]
  'time-array': number[]
}

interface AcnhCritter {
  id: number
  'file-name': string
  name: Record<string, string>
  availability: AcnhAvailability
  shadow?: string
  speed?: string       // sea only
  price: number
  'price-cj'?: number  // fish only
  'price-flick'?: number // bugs only
}

// ---------------------------------------------------------------------------
// Slim output types (must match CLAUDE.md § Schéma de données slim)
// ---------------------------------------------------------------------------

interface Critter {
  k: 'fish' | 'bugs' | 'sea'
  i: number
  fr: string
  en: string
  m: number[]
  t: number[]
  l: string
  w: 'rain' | ''
  r: string
  p: number
  ic: string
  sh?: string | number
  cj?: number
  fk?: number
  sp?: string
}

// ---------------------------------------------------------------------------
// Location translation table (EN → FR)
// ---------------------------------------------------------------------------

const LOCATION_FR: Record<string, string> = {
  // Fish
  'River': 'Rivière',
  'Pond': 'Étang',
  'River (Clifftop)': 'Rivière (falaise)',
  'River (Clifftop) & Pond': 'Rivière (falaise) & Étang',
  'River (Mouth)': 'Embouchure',
  'Sea': 'Mer',
  'Pier': 'Jetée',
  'Sea (when raining or snowing)': 'Mer',
  // Bugs
  'Flying': 'En vol',
  'Flying near hybrid flowers': 'En vol (fleurs hybrides)',
  'Flying by light': 'En vol (lumière)',
  'On trees': 'Sur les arbres',
  'On the ground': 'Au sol',
  'On flowers': 'Sur les fleurs',
  'On white flowers': 'Sur les fleurs blanches',
  'Shaking trees': 'Secouer les arbres',
  'Flying (near water)': 'En vol (bord de l\'eau)',
  'Underground': 'Sous terre',
  'On ponds and rivers': 'Sur étangs et rivières',
  'On tree stumps': 'Sur souches',
  'On palm trees': 'Sur les palmiers',
  'Under trees': 'Sous les arbres',
  'On rotten food': 'Sur nourriture avariée',
  'On the beach': 'Sur la plage',
  'On beach rocks': 'Sur rochers de plage',
  'Near trash': 'Près des poubelles',
  'On villagers': 'Sur les habitants',
  'On rocks and bush (when raining)': 'Sur rochers et buissons',
  'Hitting rocks': 'Frapper les rochers',
}

function translateLocation(location: string | undefined): string {
  if (!location) return ''
  return LOCATION_FR[location] ?? location
}

function isRainOnly(location: string | undefined): boolean {
  if (!location) return false
  const l = location.toLowerCase()
  return l.includes('when raining') || l.includes('raining or snowing')
}

// ---------------------------------------------------------------------------
// Transform
// ---------------------------------------------------------------------------

function toSlim(kind: 'fish' | 'bugs' | 'sea', src: AcnhCritter): Critter {
  const loc = src.availability.location
  const critter: Critter = {
    k: kind,
    i: src.id,
    fr: src.name['name-EUfr'] ?? src.name['name-USfr'] ?? src['file-name'],
    en: src.name['name-EUen'] ?? src.name['name-USen'] ?? src['file-name'],
    m: src.availability['month-array-northern'],
    t: src.availability['time-array'],
    l: translateLocation(loc),
    w: isRainOnly(loc) ? 'rain' : '',
    r: src.availability.rarity ?? '',
    p: src.price,
    ic: `/icons/${kind}/${src.id}.png`,
  }

  if (kind === 'fish') {
    if (src.shadow) critter.sh = src.shadow
    if (src['price-cj']) critter.cj = src['price-cj']
  }
  if (kind === 'bugs') {
    if (src['price-flick']) critter.fk = src['price-flick']
  }
  if (kind === 'sea') {
    if (src.shadow) critter.sh = src.shadow
    if (src.speed) critter.sp = src.speed
  }

  return critter
}

// ---------------------------------------------------------------------------
// Fetch helpers
// ---------------------------------------------------------------------------

async function fetchJson(url: string): Promise<Record<string, AcnhCritter>> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  return res.json() as Promise<Record<string, AcnhCritter>>
}

// ---------------------------------------------------------------------------
// Icon download
// ---------------------------------------------------------------------------

async function downloadIcon(
  kind: string,
  id: number,
  fileName: string,
  destDir: string,
): Promise<void> {
  const dest = join(destDir, `${id}.png`)
  if (existsSync(dest)) return

  const url = `${ACNHAPI_BASE}/icons/${kind}/${fileName}.png`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  const buf = await res.arrayBuffer()
  writeFileSync(dest, Buffer.from(buf))
}

async function downloadAllIcons(
  entries: Array<{ kind: string; id: number; fileName: string }>,
  iconsRoot: string,
): Promise<void> {
  const CONCURRENCY = 10
  let done = 0
  const total = entries.length

  // Group by kind
  const byKind = new Map<string, typeof entries>()
  for (const e of entries) {
    const arr = byKind.get(e.kind) ?? []
    arr.push(e)
    byKind.set(e.kind, arr)
  }

  for (const [kind, critters] of byKind) {
    const dir = join(iconsRoot, kind)
    mkdirSync(dir, { recursive: true })
    for (let i = 0; i < critters.length; i += CONCURRENCY) {
      const batch = critters.slice(i, i + CONCURRENCY)
      await Promise.all(
        batch.map(e => downloadIcon(e.kind, e.id, e.fileName, dir)),
      )
      done += batch.length
      process.stdout.write(`\r  icons: ${done}/${total}`)
    }
  }
  process.stdout.write('\n')
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const noIcons = process.argv.includes('--no-icons')

  // 1. Fetch raw data from ACNHAPI
  console.log('Fetching ACNHAPI data...')
  const [fishRaw, bugsRaw, seaRaw] = await Promise.all([
    fetchJson(`${ACNHAPI_BASE}/fish.json`),
    fetchJson(`${ACNHAPI_BASE}/bugs.json`),
    fetchJson(`${ACNHAPI_BASE}/sea.json`),
  ])

  // 2. Sort by id (ACNHAPI keys are file-names, not ordered)
  const sort = (raw: Record<string, AcnhCritter>) =>
    Object.values(raw).sort((a, b) => a.id - b.id)

  const fishSorted = sort(fishRaw)
  const bugsSorted = sort(bugsRaw)
  const seaSorted = sort(seaRaw)

  // 3. Transform to slim
  const fish = fishSorted.map(c => toSlim('fish', c))
  const bugs = bugsSorted.map(c => toSlim('bugs', c))
  const sea = seaSorted.map(c => toSlim('sea', c))

  console.log(`Transformed: ${fish.length} fish, ${bugs.length} bugs, ${sea.length} sea`)

  if (fish.length !== 80) throw new Error(`Expected 80 fish, got ${fish.length}`)
  if (bugs.length !== 80) throw new Error(`Expected 80 bugs, got ${bugs.length}`)
  if (sea.length !== 40) throw new Error(`Expected 40 sea, got ${sea.length}`)

  // 4. Write slim JSON
  const outPath = join(ROOT, 'assets', 'data', 'critters.json')
  mkdirSync(dirname(outPath), { recursive: true })
  writeFileSync(outPath, JSON.stringify({ fish, bugs, sea }, null, 2), 'utf8')
  console.log(`Written: ${outPath}`)

  // 5. Download icons
  if (!noIcons) {
    console.log('Downloading icons...')
    const allEntries = [
      ...fishSorted.map(c => ({ kind: 'fish', id: c.id, fileName: c['file-name'] })),
      ...bugsSorted.map(c => ({ kind: 'bugs', id: c.id, fileName: c['file-name'] })),
      ...seaSorted.map(c => ({ kind: 'sea', id: c.id, fileName: c['file-name'] })),
    ]
    await downloadAllIcons(allEntries, join(ROOT, 'public', 'icons'))
    console.log('Icons done.')
  }

  // 6. Summary
  const rainCritters = [...fish, ...bugs, ...sea].filter(c => c.w === 'rain')
  console.log(`\nDone — ${fish.length + bugs.length + sea.length} critters`)
  console.log(`Rain-only: ${rainCritters.map(c => c.fr).join(', ')}`)
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
