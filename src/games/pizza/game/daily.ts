import { CATEGORIES } from './categories'
import { createRng, hashString, pick } from './rng'
import type { Category, Difficulty, Prompt } from './types'
import { answersForLetter } from './validate'

/** Puzzle #1 went live on this date. */
export const LAUNCH_DAY = '2026-09-30'

/** A letter only appears against a category if there are at least this many answers for it. */
const MIN_ANSWERS: Record<Difficulty, number> = { green: 8, yellow: 4, red: 3 }

/** The three cards on the table, top to bottom: always one Easy, one Medium and one Hard. */
export const COLUMNS: Difficulty[] = ['green', 'yellow', 'red']
/** Cards in each difficulty's pile: plenty to shuffle through. */
export const PILE_SIZE = 40

/** The player's local calendar date as YYYY-MM-DD. A new puzzle drops at local midnight. */
export function todayKey(now = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** The `count` days before `dayKey`, most recent first, never before launch. */
export function previousDayKeys(dayKey: string, count: number): string[] {
  const days: string[] = []
  let d = dayKey
  while (days.length < count) {
    d = yesterdayKey(d)
    if (d < LAUNCH_DAY) break
    days.push(d)
  }
  return days
}

/** `?day=YYYY-MM-DD` for a past puzzle. Anything else (bad, future, pre-launch) means today. */
export function requestedDay(search: string, today: string): string | null {
  const day = new URLSearchParams(search).get('day')
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(day))) return null
  return day >= LAUNCH_DAY && day < today ? day : null
}

export function yesterdayKey(dayKey: string): string {
  const d = new Date(`${dayKey}T12:00:00`)
  d.setDate(d.getDate() - 1)
  return todayKey(d)
}

export function puzzleNumber(dayKey: string): number {
  const ms = Date.parse(`${dayKey}T00:00:00Z`) - Date.parse(`${LAUNCH_DAY}T00:00:00Z`)
  return Math.round(ms / 86_400_000) + 1
}

function eligibleLetters(category: Category): string[] {
  const letters: string[] = []
  for (let c = 65; c <= 90; c++) {
    const letter = String.fromCharCode(c)
    if (answersForLetter(category, letter).length >= MIN_ANSWERS[category.difficulty]) letters.push(letter)
  }
  return letters
}

const LETTERS_BY_CATEGORY = new Map(CATEGORIES.map((c) => [c.id, eligibleLetters(c)]))

/**
 * The day's three piles, one per difficulty: the same ordered cards for every player.
 * Each card on the table comes from its own pile, so the Easy card is always Easy and
 * shuffling it brings the next Easy card. Within a pile no category/letter pair repeats,
 * and neighbouring cards never share a category or a letter, so a shuffle always
 * brings something new.
 */
export function generatePiles(dayKey: string): Record<Difficulty, Prompt[]> {
  const piles = {} as Record<Difficulty, Prompt[]>
  for (const colour of COLUMNS) {
    const rng = createRng(hashString(`p-for-pizza:${dayKey}:${colour}`))
    const categories = CATEGORIES.filter((c) => c.difficulty === colour)
    const pile: Prompt[] = []
    const used = new Set<string>()
    for (let attempt = 0; pile.length < PILE_SIZE && attempt < PILE_SIZE * 200; attempt++) {
      const category = pick(rng, categories)
      const letter = pick(rng, LETTERS_BY_CATEGORY.get(category.id)!)
      const key = `${category.id}:${letter}`
      const prev = pile[pile.length - 1]
      if (used.has(key) || (prev && (prev.categoryId === category.id || prev.letter === letter))) continue
      used.add(key)
      pile.push({ id: `${colour}-${pile.length}`, categoryId: category.id, categoryName: category.name, difficulty: colour, letter })
    }
    piles[colour] = pile
  }
  return piles
}
