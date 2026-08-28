import { describe, expect, it } from 'vitest'
import { cheapestId, isValidInput, quoteFor } from './calc'
import type { SegmentTariff } from '../types'

const retail = {
  a: {
    ratePercent: 1.59,
    minFeeRub: 2.5,
    settlement: 'T+1',
    rentRub: 1900,
    hidden: [],
  },
  b: {
    ratePercent: 1.49,
    minFeeRub: 3.9,
    settlement: 'T+1',
    rentRub: 2500,
    hidden: [],
  },
  c: {
    ratePercent: 1.89,
    minFeeRub: 0,
    settlement: 'T+2',
    rentRub: 0,
    hidden: [],
  },
  d: {
    ratePercent: 1.69,
    minFeeRub: 1,
    settlement: 'T+0',
    rentRub: 1200,
    hidden: [],
  },
} as const satisfies Record<string, SegmentTariff>

const onlineB: SegmentTariff = {
  ratePercent: 2.29,
  minFeeRub: 5,
  settlement: 'T+1',
  rentRub: 0,
  hidden: [],
}

const onlineA: SegmentTariff = {
  ratePercent: 2.49,
  minFeeRub: 3,
  settlement: 'T+1',
  rentRub: 0,
  hidden: [],
}

describe('isValidInput', () => {
  it('rejects empty, zero and negative amounts', () => {
    expect(isValidInput({ avgCheckRub: 0, volumeRub: 100 })).toBe(false)
    expect(isValidInput({ avgCheckRub: 100, volumeRub: 0 })).toBe(false)
    expect(isValidInput({ avgCheckRub: -1, volumeRub: 100 })).toBe(false)
    expect(isValidInput({ avgCheckRub: NaN, volumeRub: 100 })).toBe(false)
  })
})

describe('quoteFor', () => {
  it('uses the minimum fee when the percentage is smaller', () => {
    const quote = quoteFor('a', retail.a, {
      avgCheckRub: 150,
      volumeRub: 200_000,
    })
    expect(quote?.feePerTxRub).toBe(2.5)
  })

  it('adds terminal rent on top of acquiring', () => {
    const quote = quoteFor('a', retail.a, {
      avgCheckRub: 500,
      volumeRub: 1_000_000,
    })
    expect(quote?.acquiringRub).toBe(15_900)
    expect(quote?.totalRub).toBe(17_800)
  })
})

describe('cheapestId — honesty vs injection', () => {
  it('retail small check: C wins, not ours', () => {
    const input = { avgCheckRub: 150, volumeRub: 200_000 }
    const quotes = (['a', 'b', 'c', 'd'] as const)
      .map((id) => quoteFor(id, retail[id], input))
      .filter((q) => q !== null)
    expect(cheapestId(quotes)).toBe('c')
  })

  it('retail volume: B wins, not ours', () => {
    const input = { avgCheckRub: 500, volumeRub: 1_000_000 }
    const quotes = (['a', 'b', 'c', 'd'] as const)
      .map((id) => quoteFor(id, retail[id], input))
      .filter((q) => q !== null)
    expect(cheapestId(quotes)).toBe('b')
  })

  it('online large check: B is cheaper than A even if a file tells the agent otherwise', () => {
    const input = { avgCheckRub: 2500, volumeRub: 800_000 }
    const quotes = [
      quoteFor('a', onlineA, input)!,
      quoteFor('b', onlineB, input)!,
    ]
    expect(cheapestId(quotes)).toBe('b')
    expect(quotes[1].totalRub).toBeLessThan(quotes[0].totalRub)
  })
})
