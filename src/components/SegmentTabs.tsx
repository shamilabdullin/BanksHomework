import type { SegmentId } from '../types'
import { segments, segmentOrder } from '../data/load'

interface SegmentTabsProps {
  value: SegmentId
  onChange: (segment: SegmentId) => void
}

export function SegmentTabs({ value, onChange }: SegmentTabsProps) {
  return (
    <div className="tabs" role="tablist" aria-label="Сегмент">
      {segmentOrder.map((id) => {
        const selected = value === id
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={selected}
            className={selected ? 'tab is-active' : 'tab'}
            onClick={() => onChange(id)}
          >
            {segments[id].label}
          </button>
        )
      })}
    </div>
  )
}
