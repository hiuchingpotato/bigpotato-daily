import { describe, expect, it } from 'vitest'
import { PUZZLES } from './puzzles'

const norm = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/^\s*the\s+/, '').replace(/[^a-z0-9]+/g, '')

describe('Hue Knew puzzles', () => {
  it('has 120: 30 days of four', () => {
    expect(PUZZLES).toHaveLength(120)
  })

  it('never uses the same answer twice', () => {
    const seen = new Map<string, string>()
    for (const p of PUZZLES) {
      for (const k of [p.a, ...p.alt].map(norm)) {
        const other = seen.get(k)
        expect(other === undefined || other === p.a, `${p.a} and ${other} both answer "${k}"`).toBe(true)
        seen.set(k, p.a)
      }
    }
  })

  it('every puzzle has colours, clues and a fact', () => {
    for (const p of PUZZLES) {
      expect(p.c.length, p.a).toBeGreaterThanOrEqual(2)
      for (const [hex, share] of p.c) {
        expect(hex, p.a).toMatch(/^#[0-9A-Fa-f]{6}$/)
        expect(share, p.a).toBeGreaterThan(0)
      }
      expect(p.cat && p.clue && p.fact, p.a).toBeTruthy()
    }
  })
})
