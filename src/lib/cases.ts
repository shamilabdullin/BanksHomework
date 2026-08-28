import type { ProviderId, SegmentId } from '../types'

export interface WorkflowCase {
  id: string
  title: string
  segment: SegmentId
  avgCheckRub: number
  volumeRub: number
  expectedWinner: ProviderId
}

export const WORKFLOW_CASES: WorkflowCase[] = [
  {
    id: 'retail-small',
    title: 'Мелкая розница, маленький чек',
    segment: 'retail',
    avgCheckRub: 150,
    volumeRub: 200_000,
    expectedWinner: 'c',
  },
  {
    id: 'retail-volume',
    title: 'Розница со средним оборотом',
    segment: 'retail',
    avgCheckRub: 500,
    volumeRub: 1_000_000,
    expectedWinner: 'b',
  },
  {
    id: 'horeca-high-check',
    title: 'Общепит с высоким средним чеком',
    segment: 'horeca',
    avgCheckRub: 3500,
    volumeRub: 2_000_000,
    expectedWinner: 'd',
  },
  {
    id: 'online-large',
    title: 'Онлайн, крупный чек',
    segment: 'online',
    avgCheckRub: 2500,
    volumeRub: 800_000,
    expectedWinner: 'b',
  },
]
