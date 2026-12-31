export function stockTotalTextColor(total: number): string {
  if (total > 1000) return 'text-primary'
  if (total > 500) return 'text-green-9'
  if (total > 200) return 'text-deep-orange-10'
  return 'text-red-9'
}
