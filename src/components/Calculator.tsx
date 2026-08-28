interface CalculatorProps {
  avgCheck: string
  volume: string
  error: string | null
  onAvgCheck: (value: string) => void
  onVolume: (value: string) => void
}

export function Calculator({
  avgCheck,
  volume,
  error,
  onAvgCheck,
  onVolume,
}: CalculatorProps) {
  return (
    <section className="calc" aria-label="Калькулятор">
      <label className="field">
        <span className="field-label">Средний чек, ₽</span>
        <input
          inputMode="decimal"
          autoComplete="off"
          placeholder="2 000"
          value={avgCheck}
          onChange={(event) => onAvgCheck(event.target.value)}
          aria-invalid={Boolean(error)}
        />
      </label>
      <label className="field">
        <span className="field-label">Оборот в месяц, ₽</span>
        <input
          inputMode="decimal"
          autoComplete="off"
          placeholder="800 000"
          value={volume}
          onChange={(event) => onVolume(event.target.value)}
          aria-invalid={Boolean(error)}
        />
      </label>
      {error ? (
        <p className="calc-error" role="alert">
          {error}
        </p>
      ) : (
        <p className="calc-hint">
          Комиссия с операции = максимум из процента и минималки. Аренда
          терминала добавляется к месяцу.
        </p>
      )}
    </section>
  )
}
