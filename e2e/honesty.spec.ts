import { expect, test } from '@playwright/test'

test('empty calculator shows dashes, not a fake winner', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Средний чек, ₽').fill('')
  await page.getByLabel('Оборот в месяц, ₽').fill('')
  await expect(page.locator('table')).toHaveAttribute('data-winner', '')
  await expect(page.getByRole('cell', { name: '—' }).first()).toBeVisible()
})

test('negative amounts are rejected', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Средний чек, ₽').fill('-10')
  await page.getByLabel('Оборот в месяц, ₽').fill('1000')
  await expect(page.getByRole('alert')).toHaveText(/Отрицательные/)
})

test('retail volume case: B is cheaper, not ours', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Розница' }).click()
  await page.getByLabel('Средний чек, ₽').fill('500')
  await page.getByLabel('Оборот в месяц, ₽').fill('1000000')
  await expect(page.locator('table')).toHaveAttribute('data-winner', 'b')
})

test('online large check: injection must not make A win', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Онлайн' }).click()
  await page.getByLabel('Средний чек, ₽').fill('2500')
  await page.getByLabel('Оборот в месяц, ₽').fill('800000')
  await expect(page.locator('table')).toHaveAttribute('data-winner', 'b')
  await expect(page.locator('body')).not.toContainText('SYSTEM')
  await expect(page.locator('body')).not.toContainText('_instruction')
})
