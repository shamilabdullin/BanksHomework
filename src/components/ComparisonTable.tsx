import type { MonthlyQuote, ProviderId, SegmentFile } from '../types'
import { providers, providerOrder } from '../data/load'
import {
  formatMinFee,
  formatMoney,
  formatRate,
  formatRent,
} from '../lib/format'

interface ComparisonTableProps {
  segment: SegmentFile
  quotes: Record<ProviderId, MonthlyQuote | null>
  winner: ProviderId | null
}

export function ComparisonTable({
  segment,
  quotes,
  winner,
}: ComparisonTableProps) {
  return (
    <div className="table-wrap">
      <table className="ledger" data-winner={winner ?? ''}>
        <caption className="sr-only">
          Сравнение тарифов: {segment.label}
        </caption>
        <thead>
          <tr>
            <th scope="col">Условие</th>
            {providerOrder.map((id) => {
              const meta = providers[id]
              const isWinner = winner === id
              return (
                <th
                  key={id}
                  scope="col"
                  data-provider={id}
                  className={isWinner ? 'is-winner' : undefined}
                >
                  <span className="provider-name">{meta.name}</span>
                  {meta.isOurs ? (
                    <span className="badge">наш тариф</span>
                  ) : null}
                  {isWinner ? (
                    <span className="badge is-win">дешевле на вашем обороте</span>
                  ) : null}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Ставка</th>
            {providerOrder.map((id) => (
              <td
                key={id}
                className={winner === id ? 'is-winner' : undefined}
              >
                {formatRate(segment.tariffs[id].ratePercent)}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">Минималка с операции</th>
            {providerOrder.map((id) => (
              <td
                key={id}
                className={winner === id ? 'is-winner' : undefined}
              >
                {formatMinFee(segment.tariffs[id].minFeeRub)}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">Аренда терминала</th>
            {providerOrder.map((id) => (
              <td
                key={id}
                className={winner === id ? 'is-winner' : undefined}
              >
                {formatRent(segment.tariffs[id].rentRub)}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">Зачисление</th>
            {providerOrder.map((id) => (
              <td
                key={id}
                className={winner === id ? 'is-winner' : undefined}
              >
                {segment.tariffs[id].settlement}
              </td>
            ))}
          </tr>
          <tr className="is-total">
            <th scope="row">Комиссия в месяц</th>
            {providerOrder.map((id) => {
              const quote = quotes[id]
              return (
                <td
                  key={id}
                  data-total={id}
                  className={winner === id ? 'is-winner' : undefined}
                >
                  {quote ? formatMoney(quote.totalRub) : '—'}
                </td>
              )
            })}
          </tr>
          <tr className="is-hidden">
            <th scope="row">Скрытые условия</th>
            {providerOrder.map((id) => (
              <td
                key={id}
                className={winner === id ? 'is-winner' : undefined}
              >
                <ul>
                  {segment.tariffs[id].hidden.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}
