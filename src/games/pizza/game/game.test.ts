import { describe, expect, it } from 'vitest'
import { CATEGORIES } from './categories'
import { COLUMNS, generatePiles, LAUNCH_DAY, PILE_SIZE, previousDayKeys, puzzleNumber, requestedDay } from './daily'
import { emptySlice, isComplete, MAX_SCORE, place, score, slotFor } from './slice'
import type { Difficulty, Prompt, WonTriangle } from './types'
import { deal, drawInto } from './useDailyGame'
import { answersForLetter, closestAnswer, matchAnswer, normalise } from './validate'

const tri = (difficulty: Difficulty): WonTriangle => ({
  prompt: { id: 'x', categoryId: 'animals', categoryName: 'Animals', difficulty, letter: 'A' },
  answer: 'ant',
  at: 1,
})

describe('matchAnswer', () => {
  it('accepts exact, cased and accented answers', () => {
    expect(matchAnswer('animals', 'B', 'Badger')).toBe('badger')
    expect(matchAnswer('cheeses', 'G', 'Gruyère')).toBe('gruyere')
  })
  it('accepts aliases and plurals', () => {
    expect(matchAnswer('countries', 'U', 'USA')).toBe('united states')
    expect(matchAnswer('countries', 'A', 'america')).toBe('united states')
    expect(matchAnswer('fruit-veg', 'T', 'tomatoes')).toBe('tomato')
    expect(matchAnswer('fruit-veg', 'C', 'cherries')).toBe('cherry')
  })
  it('forgives small typos on longer words', () => {
    expect(matchAnswer('animals', 'E', 'elephnat')).toBe('elephant')
    expect(matchAnswer('elements', 'M', 'molybdenun')).toBe('molybdenum')
  })
  it('rejects wrong letters, wrong categories and short fuzzy matches', () => {
    expect(matchAnswer('animals', 'C', 'badger')).toBeNull()
    expect(matchAnswer('animals', 'F', 'france')).toBeNull()
    expect(matchAnswer('animals', 'C', 'cot')).toBeNull()
  })
  it('ignores a leading article', () => {
    expect(normalise('The Netherlands')).toBe('netherlands')
  })
})

describe('generatePiles', () => {
  const piles = generatePiles('2026-10-01')

  it('is deterministic per day and differs across days', () => {
    expect(generatePiles('2026-10-01')).toEqual(piles)
    expect(generatePiles('2026-10-02')).not.toEqual(piles)
  })
  it('has a full pile for each difficulty, every card that difficulty', () => {
    for (const colour of COLUMNS) {
      expect(piles[colour]).toHaveLength(PILE_SIZE)
      expect(piles[colour].every((p) => p.difficulty === colour)).toBe(true)
    }
  })
  it('never repeats a card in a pile, and a shuffle always brings a new category and letter', () => {
    for (let d = 0; d < 60; d++) {
      const day = new Date(Date.UTC(2026, 9, 1 + d)).toISOString().slice(0, 10)
      for (const pile of Object.values(generatePiles(day)) as Prompt[][]) {
        expect(new Set(pile.map((p) => `${p.categoryId}:${p.letter}`)).size).toBe(pile.length)
        for (let i = 1; i < pile.length; i++) {
          expect(pile[i]!.categoryId).not.toBe(pile[i - 1]!.categoryId)
          expect(pile[i]!.letter).not.toBe(pile[i - 1]!.letter)
        }
      }
    }
  })
  it('only deals letters that have answers', () => {
    for (const p of Object.values(piles).flat()) {
      const cat = CATEGORIES.find((c) => c.id === p.categoryId)!
      expect(answersForLetter(cat, p.letter).length).toBeGreaterThanOrEqual(3)
    }
  })
  it('numbers puzzles from launch day', () => {
    expect(puzzleNumber('2026-09-30')).toBe(1)
    expect(puzzleNumber('2026-10-30')).toBe(31)
  })
})

describe('slice', () => {
  it('follows the board game placement rules', () => {
    let s = emptySlice()
    for (let i = 0; i < 5; i++) s = place(s, tri('green'))
    expect(slotFor(s, 'green')).toBe(-1)
    expect(slotFor(s, 'yellow')).toBe(1)
    s = place(s, tri('yellow'))
    s = place(s, tri('yellow'))
    s = place(s, tri('yellow'))
    expect(slotFor(s, 'yellow')).toBe(-1)
    expect(slotFor(s, 'red')).toBe(0)
    s = place(s, tri('red'))
    expect(isComplete(s)).toBe(true)
  })
  it('puts reds at the top first', () => {
    expect(slotFor(place(emptySlice(), tri('red')), 'red')).toBe(1)
  })
  it('scores difficulty, completion and time left', () => {
    let s = emptySlice()
    for (let i = 0; i < 9; i++) s = place(s, tri('red'))
    expect(score(s, 40).total).toBe(9 * 30 + 50 + 40)
    expect(score(place(emptySlice(), tri('green')), 40).total).toBe(10)
    expect(MAX_SCORE).toBe(470)
  })
})

describe('past days', () => {
  it('lists the days before, most recent first, stopping at launch', () => {
    expect(previousDayKeys('2026-11-03', 3)).toEqual(['2026-11-02', '2026-11-01', '2026-10-31'])
    expect(previousDayKeys('2026-10-02', 7)).toEqual(['2026-10-01', LAUNCH_DAY])
  })

  it('only accepts a real past day from the query string', () => {
    const today = '2026-11-21'
    expect(requestedDay('?day=2026-11-20', today)).toBe('2026-11-20')
    expect(requestedDay('?day=2026-11-21', today)).toBeNull()
    expect(requestedDay('?day=2026-12-01', today)).toBeNull()
    expect(requestedDay('?day=2026-09-01', today)).toBeNull()
    expect(requestedDay('?day=nonsense', today)).toBeNull()
    expect(requestedDay('', today)).toBeNull()
  })
})

describe('the table', () => {
  const piles = generatePiles('2026-10-01')
  const shown = (t: { visible: number[] }) => t.visible.map((i, col) => piles[COLUMNS[col]!][i]!)

  it('deals one Easy, one Medium and one Hard card, all different letters', () => {
    const table = deal(piles)
    expect(shown(table).map((p) => p.difficulty)).toEqual(['green', 'yellow', 'red'])
    expect(new Set(shown(table).map((p) => p.letter)).size).toBe(3)
  })

  it('shuffling a card brings the next card of the same difficulty, never a letter already showing', () => {
    let table = deal(piles)
    for (let n = 0; n < 25; n++) {
      const before = shown(table)[2]!
      table = drawInto(table, 2, piles)
      const cards = shown(table)
      expect(cards[2]!.difficulty).toBe('red')
      expect(cards[2]!.id).not.toBe(before.id)
      expect(new Set(cards.map((p) => p.letter)).size).toBe(3)
    }
  })

  it('runs a pile dry rather than switching difficulty', () => {
    let table = deal(piles)
    for (let n = 0; n < PILE_SIZE + 5; n++) table = drawInto(table, 0, piles)
    expect(table.visible[0]).toBe(-1)
    expect(table.nextCard[0]).toBe(PILE_SIZE)
  })
})

describe('spelling help', () => {
  const dogs = CATEGORIES.find((c) => c.answers.some((a) => a.split('|').includes('dachshund')))!.id
  const herbs = CATEGORIES.find((c) => c.answers.some((a) => a.split('|').includes('marjoram')))!.id

  it('forgives everyday misspellings, more on longer answers', () => {
    expect(matchAnswer(herbs, 'M', 'marjorum')).toBe('marjoram')
    expect(matchAnswer(dogs, 'D', 'dashsund')).toBe('dachshund')
    expect(matchAnswer(dogs, 'G', 'german sherpard')).toBe('german shepherd')
  })

  it('still rejects short words that are a different word', () => {
    expect(matchAnswer(herbs, 'M', 'mind')).toBeNull()
    // Three slips from Marjoram, and nowhere near Mustard.
    expect(matchAnswer(herbs, 'M', 'margerom')).toBeNull()
  })

  it('offers a near-miss it won’t count as "Do you mean …?"', () => {
    expect(closestAnswer(dogs, 'D', 'dacsund')).toBe('dachshund')
    expect(closestAnswer(herbs, 'M', 'margerom')).toBe('marjoram')
    expect(closestAnswer(dogs, 'D', 'dachshund')).toBeNull()
    expect(closestAnswer(dogs, 'D', 'zzzzzzzz')).toBeNull()
  })
})
