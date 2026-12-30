export const SHOT_SPEED_CHART_COLORS = {
  // Bandes du graphique (le 4e chiffre regle la transparence).
  sd1Band: { light: 'rgba(129, 199, 132, 0.28)', dark: 'rgb(184 255 179 / 0.39)' },
  sd2Band: { light: 'rgba(255, 213, 79, 0.25)', dark: 'rgb(154 115 232 / 0.32)' },
  // Carres de la legende, a accorder avec les bandes.
  sd1Swatch: { light: 'rgba(129, 199, 132, 0.7)', dark: 'rgba(129, 199, 132, 0.7)' },
  sd2Swatch: { light: 'rgba(255, 213, 79, 0.7)', dark: 'rgba(255, 213, 79, 0.7)' },
  // Ligne pointillee de la vitesse moyenne.
  averageLine: { light: '#333333', dark: '#eeeeee' },
  sd1Point: { light: '#1565c0', dark: '#0530b7' },
  sd2Point: { light: '#7b3fc4', dark: 'rgb(176 118 246 / 0.7)' },
  outsideSd2Point: { light: '#d32f2f', dark: '#ff6b6b' },
  outsideSd2Swatch: '#e85a5a',
  speedLine: { light: '#1565c0', dark: '#0530b7' },
} as const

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

export function speedBand(speed: number, average: number, standardDeviation: number) {
  const value = Math.round(speed * 100)
  const mean = Math.round(average * 100)
  const deviation = Math.abs(value - mean)
  const sd = Math.round(standardDeviation * 100)

  if (deviation <= sd) return 'sd1'
  if (deviation <= 2 * sd) return 'sd2'
  return 'outside'
}

export function isOutsideSd2(speed: number, average: number, standardDeviation: number) {
  return speedBand(speed, average, standardDeviation) === 'outside'
}

export function speedAxisBounds(speeds: number[], average: number, standardDeviation: number) {
  const { sd2Low, sd2High } = speedBands(average, standardDeviation)
  const min = Math.min(sd2Low, ...speeds)
  const max = Math.max(sd2High, ...speeds)
  const margin = Math.max((max - min) * 0.08, 1)
  return { min: min - margin, max: max + margin }
}
