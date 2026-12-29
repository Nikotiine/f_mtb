import { describe, expect, it } from 'vitest'
import { parseXeroCsv } from '../xeroCsv.utils.ts'

const header =
  '#,VITESSE (M/S),Δ MOY (M/S),ÉK (J),FACTEUR DE PUISSANCE (N S),TEMPS,ÂME NETTOYÉE,ÂME FROIDE,NOTES DE TIR'
const file = [
  '\uFEFF"Session Tir démarrée à 15:39"',
  header,
  '1, 341.0, 10.5, 150.7, 0.9, 15:41:03, , , ',
  '2, 323.5, -7.0, 135.7, 0.8, 15:41:46, , , "vent, rafale"',
  '-,,,,,,',
  'VITESSE MOYENNE,332.3',
  'ÉCART-TYPE,12.4',
  'SPREAD,17.5',
  'DATE, "9 décembre 2026 à 9:05",,,',
].join('\r\n')

describe('parseXeroCsv', () => {
  it('reads shots, statistics and the French date', () => {
    const session = parseXeroCsv(file)
    expect(session).toMatchObject({
      shootingAt: '2026-12-09T09:05',
      averageSpeed: 332.3,
      standardDeviation: 12.4,
      spread: 17.5,
      minAmmoSpeed: 323.5,
      maxAmmoSpeed: 341,
    })
    expect(session.shots).toHaveLength(2)
    expect(session.shots[1]).toEqual({
      number: 2,
      speed: 323.5,
      deviation: -7,
      time: '15:41:46',
      cleanBore: '',
      coldBore: '',
      note: 'vent, rafale',
    })
  })

  it.each([
    [file.replace('VITESSE (M/S)', 'VITESSE (FPS)'), 'unit'],
    ['a,b\n1,2', 'invalid'],
    [file.replace('341.0', 'abc'), 'invalid'],
    [file.replace('SPREAD,17.5', ''), 'invalid'],
  ])('refuses unusable files', (content, reason) => {
    expect(() => parseXeroCsv(content)).toThrow(reason)
  })
})
