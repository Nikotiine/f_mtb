import type { AmmunitionDto } from '@/api/Api.ts'

export type AmmunitionNumberField = 'initialSpeed' | 'weight' | 'ballisticCoefficient'

export function validAmmunitionNumber(field: AmmunitionNumberField, input: string | number) {
  const text = String(input).trim()
  const patterns = {
    initialSpeed: /^\d+(?:\.\d{1})?$/,
    weight: /^\d+$/,
    ballisticCoefficient: /^\d+(?:\.\d{1,3})?$/,
  }
  const limits = {
    initialSpeed: 9999999999.9,
    weight: 2147483647,
    ballisticCoefficient: 9999999.999,
  }
  const value = Number(text)
  return patterns[field].test(text) && value > 0 && value <= limits[field]
}

export function ammunitionLabel(ammunition: AmmunitionDto | null) {
  if (!ammunition) return ''
  const speed = ammunition.initialSpeed == null ? '' : ` - ${ammunition.initialSpeed} m/s`
  return `${ammunition.factory?.name ?? ''} - ${ammunition.name}${speed}`
}
