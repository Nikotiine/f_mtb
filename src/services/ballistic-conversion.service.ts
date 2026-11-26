export class BallisticConversionService {
  private moaMradNumerator: number = 0.290888
  private grainGrammeNumerator: number = 15.432358352941

  moaToMrad(moa: number): number {
    const res = moa * this.moaMradNumerator
    return Number(res.toFixed(2))
  }

  mradToMoa(mrad: number): number {
    const res = mrad / this.moaMradNumerator
    return Number(res.toFixed(2))
  }

  grammeToGrain(gramme: number): number {
    const res = gramme * this.grainGrammeNumerator
    return Number(res.toFixed(2))
  }

  grainToGramme(grain: number): number {
    const res = grain / this.grainGrammeNumerator
    return Number(res.toFixed(2))
  }
}

export const ballisticConversionService = new BallisticConversionService()
