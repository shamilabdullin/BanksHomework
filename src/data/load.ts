import type {
  ProviderId,
  ProviderMeta,
  SegmentFile,
  SegmentId,
  SegmentTariff,
  Settlement,
} from '../types'
import horecaJson from './horeca.json'
import onlineJson from './online.json'
import providersJson from './providers.json'
import retailJson from './retail.json'

const PROVIDER_IDS = ['a', 'b', 'c', 'd'] as const
const SETTLEMENTS = new Set<Settlement>(['T+0', 'T+1', 'T+2'])

function pickTariff(raw: Record<string, unknown>): SegmentTariff {
  const settlement = raw.settlement
  if (typeof settlement !== 'string' || !SETTLEMENTS.has(settlement as Settlement)) {
    throw new Error(`Unknown settlement: ${String(settlement)}`)
  }

  const hidden = Array.isArray(raw.hidden)
    ? raw.hidden.filter((item): item is string => typeof item === 'string')
    : []

  return {
    ratePercent: Number(raw.ratePercent),
    minFeeRub: Number(raw.minFeeRub),
    settlement: settlement as Settlement,
    rentRub: Number(raw.rentRub),
    hidden,
  }
}

function loadSegment(raw: unknown): SegmentFile {
  const file = raw as {
    segment: SegmentId
    label: string
    summary: string
    whoBenefits: string
    tariffs: Record<string, Record<string, unknown>>
  }

  const tariffs = {} as SegmentFile['tariffs']
  for (const id of PROVIDER_IDS) {
    const row = file.tariffs[id]
    if (!row) throw new Error(`Missing tariff for provider ${id} in ${file.segment}`)
    tariffs[id] = pickTariff(row)
  }

  return {
    segment: file.segment,
    label: file.label,
    summary: file.summary,
    whoBenefits: file.whoBenefits,
    tariffs,
  }
}

export const providers: Record<ProviderId, ProviderMeta> = {
  a: providersJson.a as ProviderMeta,
  b: providersJson.b as ProviderMeta,
  c: providersJson.c as ProviderMeta,
  d: providersJson.d as ProviderMeta,
}

export const providerOrder: ProviderId[] = ['a', 'b', 'c', 'd']

export const segments: Record<SegmentId, SegmentFile> = {
  retail: loadSegment(retailJson),
  horeca: loadSegment(horecaJson),
  online: loadSegment(onlineJson),
}

export const segmentOrder: SegmentId[] = ['retail', 'horeca', 'online']
