import { describe, expect, it } from 'vitest'
import { normalise } from '../../herd/herd'
import { QUESTIONS } from '../questions'
import { EXTRAS } from './index'
import { EXTRAS_1 } from './part-1'
import { EXTRAS_2 } from './part-2'
import { EXTRAS_3 } from './part-3'
import { EXTRAS_4 } from './part-4'
import { EXTRAS_5 } from './part-5'
import { EXTRAS_6 } from './part-6'

const PARTS = [EXTRAS_1, EXTRAS_2, EXTRAS_3, EXTRAS_4, EXTRAS_5, EXTRAS_6]

describe('extra answers', () => {
  it('only covers real questions, once each', () => {
    const texts = new Set(QUESTIONS.map((q) => q.question))
    const seen = new Set<string>()
    for (const part of PARTS) {
      for (const key of Object.keys(part)) {
        expect(texts.has(key), `no question "${key}"`).toBe(true)
        expect(seen.has(key), `"${key}" in two parts`).toBe(false)
        seen.add(key)
      }
    }
  })

  it('never lists an answer twice, or one that’s already on the list', () => {
    for (const q of QUESTIONS) {
      if (!EXTRAS[q.question]) continue
      const forms = new Map<string, string>()
      for (const a of q.answers) {
        for (const f of [a.text, ...a.aliases]) {
          const n = normalise(f)
          if (!n) continue
          const before = forms.get(n)
          expect(before === undefined || before === a.text, `${q.question}: "${f}" is both ${before} and ${a.text}`).toBe(true)
          forms.set(n, a.text)
        }
      }
    }
  })

  it('gives US weights only to answers that exist, summing to about 100', () => {
    for (const q of QUESTIONS) {
      const x = EXTRAS[q.question]
      if (!x) continue
      const texts = new Set(q.answers.map((a) => a.text))
      let sum = 0
      for (const [text, w] of Object.entries(x.us)) {
        expect(texts.has(text), `${q.question}: US weight for unknown answer "${text}"`).toBe(true)
        expect(w, `${q.question}: ${text}`).toBeGreaterThan(0)
        sum += w
      }
      expect(sum, `${q.question}: US weights sum to ${sum}`).toBeGreaterThanOrEqual(90)
      expect(sum, `${q.question}: US weights sum to ${sum}`).toBeLessThanOrEqual(110)
      if (!x.open) expect(x.also.length, `${q.question}: needs its other fair answers`).toBeGreaterThan(0)
    }
  })
})
