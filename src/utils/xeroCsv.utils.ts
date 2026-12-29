import type { ShootingShotsImportDto } from '@/api/Api.ts'

export type XeroSession = Omit<ShootingShotsImportDto, 'version'> & {
  /** Date locale au format datetime-local, absente si illisible */
  shootingAt?: string
}

export class XeroCsvError extends Error {
  constructor(public readonly reason: 'unit' | 'invalid') {
    super(reason)
  }
}

const MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
]

// Les notes de tir peuvent contenir des virgules ou des retours à la ligne entre guillemets.
function parseRows(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]!
    if (quoted) {
      if (char !== '"') cell += char
      else if (text[i + 1] === '"') cell += text[++i]
      else quoted = false
    } else if (char === '"' && !cell.trim()) quoted = true
    else if (char === ',') {
      row.push(cell.trim())
      cell = ''
    } else if (char === '\n') {
      rows.push([...row, cell.trim()])
      row = []
      cell = ''
    } else cell += char
  }
  rows.push([...row, cell.trim()])
  return rows
}

function toNumber(value: string | undefined): number {
  if (!value || !/^-?\d+(?:\.\d+)?$/.test(value)) throw new XeroCsvError('invalid')
  return Math.round(Number(value) * 100) / 100
}

function toDateTimeLocal(value: string | undefined): string | undefined {
  const match = value?.match(/^(\d{1,2})(?:er)? (\S+) (\d{4}) à (\d{1,2}):(\d{2})$/)
  if (!match) return
  const [, day, monthName, year, hour, minute] = match
  const month = MONTHS.indexOf(monthName!.toLowerCase()) + 1
  if (!month) return
  const pad = (part: string | number) => String(part).padStart(2, '0')
  return `${year}-${pad(month)}-${pad(day!)}T${pad(hour!)}:${minute}`
}

/** Lit l'export CSV (français, m/s) du chronographe Garmin Xero C1 Pro. */
export function parseXeroCsv(content: string): XeroSession {
  const rows = parseRows(content.replace(/\uFEFF/g, '').normalize('NFC'))
  const headerIndex = rows.findIndex((row) => row[0] === '#')
  const unit = rows[headerIndex]?.[1]
  if (!unit?.startsWith('VITESSE (')) throw new XeroCsvError('invalid')
  if (unit !== 'VITESSE (M/S)') throw new XeroCsvError('unit')

  const shots: XeroSession['shots'] = []
  for (const row of rows.slice(headerIndex + 1)) {
    if (!/^\d+$/.test(row[0] ?? '')) break
    const [number, speed, deviation, , , time = '', cleanBore = '', coldBore = '', note = ''] = row
    shots.push({
      number: Number(number),
      speed: toNumber(speed),
      deviation: toNumber(deviation),
      time,
      cleanBore,
      coldBore,
      note,
    })
  }
  if (!shots.length || shots.length > 1000) throw new XeroCsvError('invalid')

  const summary = (label: string) => rows.find((row) => row[0] === label)?.[1]
  const speeds = shots.map((shot) => shot.speed)
  return {
    shootingAt: toDateTimeLocal(summary('DATE')),
    averageSpeed: toNumber(summary('VITESSE MOYENNE')),
    standardDeviation: toNumber(summary('ÉCART-TYPE')),
    spread: toNumber(summary('SPREAD')),
    minAmmoSpeed: Math.min(...speeds),
    maxAmmoSpeed: Math.max(...speeds),
    shots,
  }
}
