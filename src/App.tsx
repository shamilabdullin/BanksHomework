import { useMemo, useState } from 'react'
import { Calculator } from './components/Calculator'
import { ComparisonTable } from './components/ComparisonTable'
import { SegmentTabs } from './components/SegmentTabs'
import { VerdictCards } from './components/VerdictCards'
import { providers, providerOrder, segments } from './data/load'
import { cheapestId, quoteFor } from './lib/calc'
import { parseAmount } from './lib/format'
import type { MonthlyQuote, ProviderId, SegmentId } from './types'

function inputError(avgRaw: string, volumeRaw: string): string | null {
  if (avgRaw.trim() === '' && volumeRaw.trim() === '') return null

  const avg = parseAmount(avgRaw)
  const volume = parseAmount(volumeRaw)

  if (avgRaw.trim() === '' || volumeRaw.trim() === '') {
    return 'Нужны оба числа: средний чек и оборот.'
  }
  if (!Number.isFinite(avg) || !Number.isFinite(volume)) {
    return 'Введите числа, без текста.'
  }
  if (avg < 0 || volume < 0) {
    return 'Отрицательные суммы не считаем.'
  }
  if (avg === 0 || volume === 0) {
    return 'Ноль не подходит: не из чего считать операции.'
  }
  return null
}

export default function App() {
  const [segmentId, setSegmentId] = useState<SegmentId>('retail')
  const [avgCheck, setAvgCheck] = useState('500')
  const [volume, setVolume] = useState('1000000')

  const error = inputError(avgCheck, volume)
  const segment = segments[segmentId]

  const quotes = useMemo(() => {
    const result = {} as Record<ProviderId, MonthlyQuote | null>
    const avgCheckRub = parseAmount(avgCheck)
    const volumeRub = parseAmount(volume)
    const valid = error === null && avgCheck.trim() !== '' && volume.trim() !== ''

    for (const id of providerOrder) {
      result[id] = valid
        ? quoteFor(id, segment.tariffs[id], {
            avgCheckRub,
            volumeRub,
          })
        : null
    }
    return result
  }, [avgCheck, volume, error, segment])

  const winner = cheapestId(
    providerOrder
      .map((id) => quotes[id])
      .filter((quote): quote is MonthlyQuote => quote !== null),
  )

  const winnerName = winner ? providers[winner].name : null

  return (
    <div className="stage">
      <div className="page">
        <p className="bank-crest" aria-hidden="true">
          <span>Frontier · National · Clearing</span>
          <span className="stars">★ Est. 1874 ★</span>
        </p>
        <header className="masthead">
          <p className="kicker">Абстрактный эквайринг</p>
          <h1>Витрина тарифов</h1>
          <p className="lede">
            Четыре провайдера, три сегмента, один расчёт. Процент сам по себе
            ничего не значит: минималка съедает мелкий чек, аренда терминала
            съедает маленький оборот. Цифры учебные, брендов нет.
          </p>
        </header>

        <SegmentTabs value={segmentId} onChange={setSegmentId} />

        <p className="segment-line">{segment.summary}</p>

        <Calculator
          avgCheck={avgCheck}
          volume={volume}
          error={error}
          onAvgCheck={setAvgCheck}
          onVolume={setVolume}
        />

        <ComparisonTable segment={segment} quotes={quotes} winner={winner} />

        <VerdictCards active={segmentId} winnerName={winnerName} />

        <footer className="colophon">
          Учебный проект. Сравнение честное: «наш» тариф не подкручен в
          интерфейсе. Если на вашем обороте дешевле другой провайдер — таблица
          это показывает.
        </footer>
      </div>
    </div>
  )
}
