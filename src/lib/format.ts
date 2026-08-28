const money = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
})

const moneyPrecise = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatMoney(value: number, precise = false): string {
  return (precise ? moneyPrecise : money).format(value)
}

export function formatRate(percent: number): string {
  return `${percent.toLocaleString('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} %`
}

export function formatMinFee(value: number): string {
  if (value === 0) return 'нет'
  return formatMoney(value, true)
}

export function formatRent(value: number): string {
  if (value === 0) return 'нет'
  return `${formatMoney(value)} / мес`
}

export function parseAmount(raw: string): number {
  const normalized = raw.replace(/\s/g, '').replace(',', '.')
  if (normalized === '') return Number.NaN
  return Number(normalized)
}
