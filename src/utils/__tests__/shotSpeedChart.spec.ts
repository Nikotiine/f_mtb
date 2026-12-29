import { describe, expect, it } from 'vitest'
import { isOutsideSd2, speedAxisBounds, speedBand, speedBands } from '../shotSpeedChart'

describe('speed chart bands', () => {
  it('uses the average and standard deviation for SD1 and SD2', () => {
    expect(speedBands(310, 3.5)).toEqual({
      sd1Low: 306.5,
      sd1High: 313.5,
      sd2Low: 303,
      sd2High: 317,
    })
  })

  it('marks only speeds strictly outside SD2, including with decimal bounds', () => {
    expect([302.99, 303, 310, 317, 317.01].map((speed) => isOutsideSd2(speed, 310, 3.5))).toEqual([
      true,
      false,
      false,
      false,
      true,
    ])
    expect(isOutsideSd2(0.3, 0.1, 0.1)).toBe(false)
    expect(isOutsideSd2(310, 310, 0)).toBe(false)
    expect(isOutsideSd2(310.01, 310, 0)).toBe(true)
  })

  it('classifies SD1, the non-cumulative SD2 band, and outliers at exact boundaries', () => {
    expect(
      [306.5, 306.49, 313.5, 313.51, 303, 317, 302.99, 317.01].map((speed) =>
        speedBand(speed, 310, 3.5),
      ),
    ).toEqual(['sd1', 'sd2', 'sd1', 'sd2', 'sd2', 'sd2', 'outside', 'outside'])
  })

  it('includes both the full SD2 zone and all speeds in the axis', () => {
    const bounds = speedAxisBounds([290, 312], 310, 3.5)
    expect(bounds.min).toBeLessThan(290)
    expect(bounds.max).toBeGreaterThan(317)
    expect(speedAxisBounds([310], 310, 0)).toEqual({ min: 309, max: 311 })
  })
})
