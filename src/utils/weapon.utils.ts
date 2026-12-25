export function validWeaponLength(input: string | number): boolean {
  const text = String(input).trim()
  const value = Number(text)
  return /^\d+(?:\.\d{1,2})?$/.test(text) && value >= 0.01 && value <= 99999999.99
}
