import type { SegmentId } from '../types'
import { providers, segmentOrder, segments } from '../data/load'

interface VerdictCardsProps {
  active: SegmentId
  winnerName: string | null
}

export function VerdictCards({ active, winnerName }: VerdictCardsProps) {
  return (
    <section className="verdicts" aria-label="Кому выгодно">
      {segmentOrder.map((id) => {
        const segment = segments[id]
        const isActive = id === active
        return (
          <article
            key={id}
            className={isActive ? 'verdict is-active' : 'verdict'}
          >
            <h3>{segment.label}</h3>
            <p className="who">{segment.whoBenefits}</p>
            <p>{segment.summary}</p>
            {isActive && winnerName ? (
              <p className="verdict-now">
                На введённом обороте дешевле {winnerName}
                {winnerName === providers.a.name
                  ? ''
                  : ` — не ${providers.a.name}.`}
              </p>
            ) : null}
          </article>
        )
      })}
    </section>
  )
}
