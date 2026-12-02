import { describe, expect, it } from 'vitest'
import { dateOf, puzzleNo, RANKS } from './summary'

describe('Word Wheel days', () => {
  it('numbers puzzles from 1 November 2026, at local midnight', () => {
    expect(puzzleNo(new Date(2026, 10, 1, 0, 1))).toBe(1)
    expect(puzzleNo(new Date(2026, 11, 2, 23, 59))).toBe(32)
    expect(dateOf(32).getDate()).toBe(2)
  })

  it('ranks run from Seed potato to Top spud', () => {
    expect(RANKS[0]![1]).toBe('Seed potato')
    expect(RANKS.at(-1)).toEqual([1, 'Top spud'])
  })
})
