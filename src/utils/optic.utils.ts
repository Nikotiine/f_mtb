import type { OpticDto } from '@/api/Api.ts'

export const opticNumberFields = [
  'minZoom',
  'maxZoom',
  'bodyDiameter',
  'lensDiameter',
  'maxElevation',
  'maxDrift',
] as const
export type OpticNumberField = (typeof opticNumberFields)[number]

export function validOpticInteger(input: string | number | null | undefined) {
  const text = String(input ?? '').trim()
  return /^\d+$/.test(text) && Number(text) <= 2147483647
}

export function opticZoomLens(optic: OpticDto) {
  return `${optic.minZoom}X${optic.maxZoom}-${optic.lensDiameter}`
}

export function opticLabel(optic: OpticDto) {
  return `${optic.factory?.name ?? ''} - ${optic.name} ${opticZoomLens(optic)}`
}
