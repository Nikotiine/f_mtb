export function speedBands(average: number, standardDeviation: number) {
  const mean = Math.round(average * 100)
  const sd = Math.round(standardDeviation * 100)
  return {
    sd1Low: (mean - sd) / 100,
    sd1High: (mean + sd) / 100,
    sd2Low: (mean - 2 * sd) / 100,
    sd2High: (mean + 2 * sd) / 100,
  }
}

export function isOutsideSd2(speed: number, average: number, standardDeviation: number) {
  const { sd2Low, sd2High } = speedBands(average, standardDeviation)
  const value = Math.round(speed * 100)
  return value < Math.round(sd2Low * 100) || value > Math.round(sd2High * 100)
}

export function speedAxisBounds(speeds: number[], average: number, standardDeviation: number) {
  const { sd2Low, sd2High } = speedBands(average, standardDeviation)
  const min = Math.min(sd2Low, ...speeds)
  const max = Math.max(sd2High, ...speeds)
  const margin = Math.max((max - min) * 0.08, 1)
  return { min: min - margin, max: max + margin }
}
