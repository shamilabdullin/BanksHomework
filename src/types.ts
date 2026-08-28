export type ProviderId = 'a' | 'b' | 'c' | 'd'
export type SegmentId = 'retail' | 'horeca' | 'online'

export type Settlement = 'T+0' | 'T+1' | 'T+2'

export interface ProviderMeta {
  id: ProviderId
  name: string
  isOurs: boolean
}

export interface SegmentTariff {
  ratePercent: number
  minFeeRub: number
  settlement: Settlement
  rentRub: number
  hidden: string[]
}

export interface SegmentFile {
  segment: SegmentId
  label: string
  summary: string
  whoBenefits: string
  tariffs: Record<ProviderId, SegmentTariff>
}

export interface CalculatorInput {
  avgCheckRub: number
  volumeRub: number
}

export interface MonthlyQuote {
  providerId: ProviderId
  txCount: number
  feePerTxRub: number
  acquiringRub: number
  rentRub: number
  totalRub: number
}
