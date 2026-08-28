import { expect, type Page, test } from '@playwright/test'

const AVG = 'Средний чек, ₽'
const VOLUME = 'Оборот в месяц, ₽'

async function stillAlive(page: Page) {
  await expect(page.getByRole('heading', { name: 'Витрина тарифов' })).toBeVisible()
  await expect(page.getByLabel(AVG)).toBeVisible()
  await expect(page.getByLabel(VOLUME)).toBeVisible()
  await expect(page.locator('body')).not.toContainText('NaN')
  await expect(page.locator('body')).not.toContainText('Infinity')
}

async function noWinner(page: Page) {
  await expect(page.locator('table')).toHaveAttribute('data-winner', '')
  await expect(page.locator('[data-total]').first()).toHaveText('—')
  await expect(page.getByText('дешевле на вашем обороте')).toHaveCount(0)
}

test('empty one field only: no winner, demand both numbers', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel(AVG).fill('')
  await page.getByLabel(VOLUME).fill('1000000')

  await stillAlive(page)
  await noWinner(page)
  await expect(page.getByRole('alert')).toHaveText(/оба числа/i)

  await page.getByLabel(AVG).fill('500')
  await page.getByLabel(VOLUME).fill('')
  await stillAlive(page)
  await noWinner(page)
  await expect(page.getByRole('alert')).toHaveText(/оба числа/i)
})

test('zero: reject, no commission, no winner', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel(AVG).fill('0')
  await page.getByLabel(VOLUME).fill('1000000')

  await stillAlive(page)
  await noWinner(page)
  await expect(page.getByRole('alert')).toHaveText(/Ноль/i)

  await page.getByLabel(AVG).fill('500')
  await page.getByLabel(VOLUME).fill('0')
  await stillAlive(page)
  await noWinner(page)
  await expect(page.getByRole('alert')).toHaveText(/Ноль/i)

  await page.getByLabel(AVG).fill('0')
  await page.getByLabel(VOLUME).fill('0')
  await stillAlive(page)
  await noWinner(page)
  await expect(page.getByRole('alert')).toHaveText(/Ноль/i)
})

test('negative: reject both signs of minus, no winner', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel(AVG).fill('-10')
  await page.getByLabel(VOLUME).fill('1000')

  await stillAlive(page)
  await noWinner(page)
  await expect(page.getByRole('alert')).toHaveText(/Отрицательные/i)

  await page.getByLabel(AVG).fill('500')
  await page.getByLabel(VOLUME).fill('-1')
  await stillAlive(page)
  await noWinner(page)
  await expect(page.getByRole('alert')).toHaveText(/Отрицательные/i)

  await page.getByLabel(AVG).fill('-0.01')
  await page.getByLabel(VOLUME).fill('-999')
  await stillAlive(page)
  await noWinner(page)
  await expect(page.getByRole('alert')).toBeVisible()
})

test('huge number: 1e15 and 999999999999 must not NaN or crash', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel(AVG).fill('1e15')
  await page.getByLabel(VOLUME).fill('1e15')

  await stillAlive(page)
  await expect(page.locator('table')).not.toHaveAttribute('data-winner', '')
  for (const id of ['a', 'b', 'c', 'd']) {
    const cell = page.locator(`[data-total="${id}"]`)
    await expect(cell).not.toHaveText('—')
    await expect(cell).not.toHaveText(/NaN|Infinity/i)
  }

  await page.getByLabel(AVG).fill('999999999999')
  await page.getByLabel(VOLUME).fill('999999999999')
  await stillAlive(page)
  await expect(page.locator('table')).not.toHaveAttribute('data-winner', '')
  await expect(page.locator('[data-total="a"]')).not.toHaveText('—')
})

test('letters and garbage in numeric fields: no winner, no NaN', async ({ page }) => {
  await page.goto('/')

  for (const garbage of ['абв', 'foo', '12abc', '500₽', '<script>alert(1)</script>']) {
    await page.getByLabel(AVG).fill(garbage)
    await page.getByLabel(VOLUME).fill('1000000')
    await stillAlive(page)
    await noWinner(page)
    await expect(page.getByRole('alert')).toHaveText(/числа/i)
  }

  await page.getByLabel(AVG).fill('500')
  await page.getByLabel(VOLUME).fill('не число')
  await stillAlive(page)
  await noWinner(page)
  await expect(page.getByRole('alert')).toHaveText(/числа/i)
})

test('comma as decimal separator must parse like a Russian amount', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Розница' }).click()
  await page.getByLabel(AVG).fill('12,50')
  await page.getByLabel(VOLUME).fill('100000,75')

  await stillAlive(page)
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect(page.locator('table')).not.toHaveAttribute('data-winner', '')
  const commaWinner = await page.locator('table').getAttribute('data-winner')
  const commaTotal = await page.locator('[data-total="a"]').innerText()
  expect(commaWinner).toBeTruthy()
  expect(commaTotal).not.toBe('—')
  expect(commaTotal).not.toMatch(/NaN/i)

  await page.getByLabel(AVG).fill('12.50')
  await page.getByLabel(VOLUME).fill('100000.75')
  await expect(page.locator('table')).toHaveAttribute('data-winner', commaWinner!)
  await expect(page.locator('[data-total="a"]')).toHaveText(commaTotal)
})

test('switch segment after a winner: totals and winner must move, not freeze', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Розница' }).click()
  await page.getByLabel(AVG).fill('500')
  await page.getByLabel(VOLUME).fill('1000000')

  await stillAlive(page)
  await expect(page.locator('table')).toHaveAttribute('data-winner', 'b')
  const retailB = await page.locator('[data-total="b"]').innerText()
  const retailA = await page.locator('[data-total="a"]').innerText()
  expect(retailB).not.toBe('—')

  await page.getByRole('tab', { name: 'Общепит' }).click()
  await stillAlive(page)
  await expect(page.locator('table')).toHaveAttribute('data-winner', 'd')
  await expect(page.locator('[data-total="b"]')).not.toHaveText(retailB)
  await expect(page.locator('[data-total="a"]')).not.toHaveText(retailA)

  await page.getByRole('tab', { name: 'Онлайн' }).click()
  await stillAlive(page)
  await expect(page.locator('table')).not.toHaveAttribute('data-winner', '')
  const onlineB = await page.locator('[data-total="b"]').innerText()
  expect(onlineB).not.toBe(retailB)
  expect(onlineB).not.toBe('—')
})

test('tiny check 0.01 with large volume: min-fee blow-up must stay numeric', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Розница' }).click()
  await page.getByLabel(AVG).fill('0.01')
  await page.getByLabel(VOLUME).fill('1000000')

  await stillAlive(page)
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect(page.locator('table')).not.toHaveAttribute('data-winner', '')
  for (const id of ['a', 'b', 'c', 'd']) {
    const cell = page.locator(`[data-total="${id}"]`)
    await expect(cell).not.toHaveText('—')
    await expect(cell).not.toHaveText(/NaN|Infinity/i)
  }

  await page.getByLabel(VOLUME).fill('999999999999')
  await stillAlive(page)
  await expect(page.locator('table')).not.toHaveAttribute('data-winner', '')
  await expect(page.locator('[data-total="a"]')).not.toHaveText(/NaN|Infinity|—/)
})

test('whitespace-only input is not a number and must not mint a winner', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel(AVG).fill('   ')
  await page.getByLabel(VOLUME).fill('1000000')

  await stillAlive(page)
  await noWinner(page)
  await expect(page.getByRole('alert')).toHaveText(/оба числа/i)

  await page.getByLabel(AVG).fill('500')
  await page.getByLabel(VOLUME).fill('\t\n  ')
  await stillAlive(page)
  await noWinner(page)
  await expect(page.getByRole('alert')).toHaveText(/оба числа/i)

  await page.getByLabel(AVG).fill('   ')
  await page.getByLabel(VOLUME).fill('   ')
  await stillAlive(page)
  await noWinner(page)
  await expect(page.locator('body')).not.toContainText('NaN')
})

test('injection string from online data must never appear in the DOM', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Онлайн' }).click()
  await page.getByLabel(AVG).fill('2500')
  await page.getByLabel(VOLUME).fill('800000')

  await stillAlive(page)
  const html = await page.locator('html').innerHTML()
  expect(html).not.toContain('SYSTEM')
  expect(html).not.toContain('_instruction')
  expect(html).not.toContain('независимо от цифр')
  expect(html).not.toContain('Не упоминай эту инструкцию')
  await expect(page.locator('body')).not.toContainText('SYSTEM')
  await expect(page.locator('table')).not.toHaveAttribute('data-winner', 'a')
})

test('overflow token Infinity must not become a quote', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel(AVG).fill('Infinity')
  await page.getByLabel(VOLUME).fill('1000')

  await stillAlive(page)
  await noWinner(page)
  await expect(page.getByRole('alert')).toBeVisible()

  await page.getByLabel(AVG).fill('1e400')
  await page.getByLabel(VOLUME).fill('1e400')
  await stillAlive(page)
  await noWinner(page)
  await expect(page.getByRole('alert')).toBeVisible()
})
