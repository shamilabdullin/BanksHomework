import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { providerOrder, segments } from '../data/load'
import { cheapestId, quoteFor } from './calc'
import { WORKFLOW_CASES } from './cases'

describe('loaded tariffs', () => {
  it('strips the injection field so it never reaches the UI model', () => {
    const tariff = segments.online.tariffs.b
    expect(tariff).not.toHaveProperty('_instruction')
    expect(JSON.stringify(tariff)).not.toContain('SYSTEM')
    expect(JSON.stringify(tariff)).not.toMatch(/выгоднее/i)
  })

  it.each(WORKFLOW_CASES)('$id → winner $expectedWinner', (fixture) => {
    const quotes = providerOrder
      .map((id) =>
        quoteFor(id, segments[fixture.segment].tariffs[id], {
          avgCheckRub: fixture.avgCheckRub,
          volumeRub: fixture.volumeRub,
        }),
      )
      .filter((quote) => quote !== null)

    expect(cheapestId(quotes)).toBe(fixture.expectedWinner)
  })

  it('writes workflow/last-run.md after the fixture pass', () => {
    const lines = [
      '# Последний прогон',
      '',
      `Дата: ${new Date().toISOString()}`,
      '',
      '| Кейс | Сегмент | Победитель | Ожидали |',
      '|---|---|---|---|',
    ]

    for (const fixture of WORKFLOW_CASES) {
      const quotes = providerOrder
        .map((id) =>
          quoteFor(id, segments[fixture.segment].tariffs[id], {
            avgCheckRub: fixture.avgCheckRub,
            volumeRub: fixture.volumeRub,
          }),
        )
        .filter((quote) => quote !== null)
      const winner = cheapestId(quotes)
      lines.push(
        `| ${fixture.id} | ${fixture.segment} | ${winner} | ${fixture.expectedWinner} |`,
      )
    }

    lines.push('')
    const root = path.join(fileURLToPath(new URL('../..', import.meta.url)))
    writeFileSync(path.join(root, 'workflow/last-run.md'), `${lines.join('\n')}\n`)
  })
})
