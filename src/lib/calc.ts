import type {
  CalculatorInput,
  MonthlyQuote,
  ProviderId,
  SegmentTariff,
} from '../types'

export function isValidInput(input: CalculatorInput): boolean {
  return (
    Number.isFinite(input.avgCheckRub) &&
    Number.isFinite(input.volumeRub) &&
    input.avgCheckRub > 0 &&
    input.volumeRub > 0
  )
}

export function quoteFor(
  providerId: ProviderId,
  tariff: SegmentTariff,
  input: CalculatorInput,
): MonthlyQuote | null {
  if (!isValidInput(input)) return null

  const txCount = input.volumeRub / input.avgCheckRub
  const percentFee = input.avgCheckRub * (tariff.ratePercent / 100)
  const feePerTxRub = Math.max(percentFee, tariff.minFeeRub)
  const acquiringRub = txCount * feePerTxRub
  const rentRub = tariff.rentRub

  return {
    providerId,
    txCount,
    feePerTxRub,
    acquiringRub,
    rentRub,
    totalRub: acquiringRub + rentRub,
  }
}

export function cheapestId(quotes: MonthlyQuote[]): ProviderId | null {
  if (quotes.length === 0) return null
  return quotes.reduce((best, quote) =>
    quote.totalRub < best.totalRub ? quote : best,
  ).providerId
}
