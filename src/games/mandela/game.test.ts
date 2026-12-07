import { describe, expect, it } from 'vitest'
import { dayNo, marks, roundsFor, runBefore, score, speedBonus } from './game'
import { DAYS } from './rounds'

describe('Mandela Effect scoring', () => {
  it('gives the full speed bonus at once and none after the window', () => {
    expect(speedBonus(0, 10)).toBe(50)
    expect(speedBonus(5000, 10)).toBe(25)
    expect(speedBonus(12000, 10)).toBe(0)
  })

  it('scores 0 for a wrong answer, or -50 if the player was sure', () => {
    expect(score({ correct: false, ms: 1000, sure: false, run: 2, windowS: 10 })).toBe(0)
    expect(score({ correct: false, ms: 1000, sure: true, run: 2, windowS: 10 })).toBe(-50)
  })

  it('multiplies a run of right answers and doubles a sure one', () => {
    expect(score({ correct: true, ms: 0, sure: false, run: 0, windowS: 10 })).toBe(150)
    expect(score({ correct: true, ms: 0, sure: false, run: 1, windowS: 10 })).toBe(180)
    expect(score({ correct: true, ms: 0, sure: false, run: 2, windowS: 10 })).toBe(225)
    expect(score({ correct: true, ms: 0, sure: true, run: 2, windowS: 10 })).toBe(450)
  })

  it('counts the run of right answers just before a round', () => {
    const a = (correct: boolean) => ({ id: 'x', correct, ms: 0, sure: false, points: 0 })
    expect(runBefore([])).toBe(0)
    expect(runBefore([a(true), a(false), a(true)])).toBe(1)
    expect(runBefore([a(true), a(true)])).toBe(2)
  })

  it('marks each round, with a padlock for sure ones', () => {
    expect(marks([{ id: 'x', correct: true, ms: 0, sure: true, points: 0 }, { id: 'y', correct: false, ms: 0, sure: false, points: 0 }])).toBe('✅🔒 ❌')
  })
})

describe('Mandela Effect days', () => {
  it('has five days of three rounds, every id unique', () => {
    expect(DAYS).toHaveLength(5)
    for (const d of DAYS) expect(d).toHaveLength(3)
    const ids = DAYS.flat().map((r) => r.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('starts on 3 December 2026 and cycles the five days', () => {
    expect(dayNo(new Date(2026, 11, 3, 9))).toBe(1)
    expect(dayNo(new Date(2026, 11, 7, 23))).toBe(5)
    expect(roundsFor(6)).toBe(roundsFor(1))
  })
})
