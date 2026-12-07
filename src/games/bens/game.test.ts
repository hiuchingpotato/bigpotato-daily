import { describe, expect, it } from 'vitest'
import { questionsForDay } from '../mentality/mentality'
import { benQuestions, MAX_SCORE, placeOf, replay, scoreRound } from './game'

const DAY = '2026-12-07'

describe("Ben's Herd Mentality", () => {
  it('plays the same six questions as Herd Mentality that day', () => {
    expect(benQuestions(DAY).map((q) => q.q)).toEqual(questionsForDay(DAY).map((p) => p.question))
  })

  it('lists answers most popular first, with shares', () => {
    for (const q of benQuestions(DAY)) {
      const pcts = q.answers.map((a) => a.pct)
      expect([...pcts].sort((a, b) => b - a)).toEqual(pcts)
      expect(q.answers[0]!.name).toBe(q.prompt.answers[q.order[0]!]!.text)
    }
  })

  it('matches with Herd Mentality’s forgiving matching', () => {
    const q = benQuestions(DAY)[0]!
    const top = q.answers[0]!.name
    expect(placeOf(q, top.toUpperCase())).toBe(0)
    expect(placeOf(q, 'zzzz nothing like it')).toBe(-1)
  })

  it('scores the herd, second place and the Pink Cow like Ben’s version', () => {
    expect(scoreRound(1, 0, false)).toMatchObject({ points: 100, herd: 1, cow: false, gain: 2 })
    expect(scoreRound(1, 2, false).points).toBe(225)
    expect(scoreRound(2, 1, false)).toMatchObject({ points: 75, herd: 1, cow: false, gain: 1 })
    expect(scoreRound(0, 1, false)).toMatchObject({ points: 0, herd: 1, cow: true, gain: 0 })
    // The Pink Cow halves the round after.
    expect(scoreRound(1, 1, true).points).toBe(75)
  })

  it('a perfect day scores the maximum', () => {
    const qs = benQuestions(DAY)
    const p = replay(qs, qs.map((q) => q.answers[0]!.name))
    expect(p.score).toBe(MAX_SCORE)
    expect(p.history.every((t) => t.rank === 1)).toBe(true)
  })
})
