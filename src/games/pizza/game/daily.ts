import { CATEGORIES } from './categories'
import { createRng, hashString, shuffle } from './rng'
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

/** Neighbouring cards in a pile never share a letter with any of these last few. */
const LETTER_GAP = 4

/**
 * Each day opens each pile with this many categories, taken in turn from a fixed order,
 * so consecutive days never open with the same ones: the cards you see first, and keep
 * seeing if you don't shuffle, change every day.
 */
export const OPENERS = 3

/**
 * How far along its own letters each category steps from one day to the next. More
 * than one, so a letter a category skipped past yesterday (to keep letters apart) isn't
 * where it starts today.
 */
const LETTER_STEP = 5

/** A steady number per deal: the puzzle number, plus the replay round for "Play again" deals. */
function dealNumber(dayKey: string): number {
  const [, day, round] = /^(\d{4}-\d{2}-\d{2})(?:~(\d+))?$/.exec(dayKey) ?? []
  const n = day ? puzzleNumber(day) : hashString(dayKey) % 1000
  return n + Number(round ?? 0)
}

/** A list turned round so it starts `by` places along. */
function rotate<T>(items: T[], by: number): T[] {
  if (items.length === 0) return items
  const k = ((by % items.length) + items.length) % items.length
  return [...items.slice(k), ...items.slice(0, k)]
}

/**
 * The day's three piles, one per difficulty: the same ordered cards for every player.
 * Each card on the table comes from its own pile, so the Easy card is always Easy and
 * shuffling it brings the next Easy card.
 *
 * Shuffling should feel like a fresh card every time, so each pile is dealt like a
 * bag rather than by picking at random:
 *  - every category of that difficulty comes up once, in a shuffled order, before any
 *    comes round again (and never twice in a row across rounds);
 *  - each category works through its own shuffled letters, so when it comes round
 *    again it's with a new letter;
 *  - no letter repeats within LETTER_GAP cards, so shuffling never brings the same
 *    letter straight back.
 */
export function generatePiles(dayKey: string): Record<Difficulty, Prompt[]> {
  const piles = {} as Record<Difficulty, Prompt[]>
  const n = dealNumber(dayKey)
  for (const colour of COLUMNS) {
    const rng = createRng(hashString(`p-for-pizza:${dayKey}:${colour}`))
    const categories = CATEGORIES.filter((c) => c.difficulty === colour && LETTERS_BY_CATEGORY.get(c.id)!.length > 0)
    // Day to day variety: a fixed order of categories, and of each category's letters,
    // that every day steps along, so today's openers and letters aren't yesterday's.
    const order = shuffle(createRng(hashString(`p-for-pizza:order:${colour}`)), categories)
    const letters = new Map(
      categories.map((c) => [c.id, rotate(shuffle(createRng(hashString(`p-for-pizza:letters:${c.id}`)), LETTERS_BY_CATEGORY.get(c.id)!), n * LETTER_STEP)]),
    )
    // The day's openers, in a shuffled order so any of them can be the very first card.
    const openers = shuffle(
      rng,
      Array.from({ length: Math.min(OPENERS, order.length) }, (_, k) => order[(n * OPENERS + k) % order.length]!),
    )
    const pile: Prompt[] = []
    // The first round opens with the day's openers, in order, then the rest shuffled.
    let bag: Category[] = [...openers, ...shuffle(rng, categories.filter((c) => !openers.includes(c)))]
    let locked = openers.length
    while (pile.length < PILE_SIZE) {
      if (bag.length === 0) {
        bag = shuffle(rng, categories)
        // Don't start the new round with the category that ended the last one.
        const last = pile[pile.length - 1]
        if (last && bag.length > 1 && bag[0]!.id === last.categoryId) [bag[0], bag[1]] = [bag[1]!, bag[0]!]
      }
      // The next category in the bag that has a letter not seen in the last few cards
      // (the first in the bag if none has).
      // (If none has, settle for just not repeating the card before's letter.)
      let recent = new Set(pile.slice(-LETTER_GAP).map((p) => p.letter))
      const fresh = (c: Category) => letters.get(c.id)!.some((l) => !recent.has(l))
      if (!bag.some(fresh)) recent = new Set(pile.slice(-1).map((p) => p.letter))
      // Never the same category twice in a row, either.
      const prev = pile[pile.length - 1]?.categoryId
      const allowed = (c: Category) => c.id !== prev || bag.length === 1
      let pickAt = bag.findIndex((c, i) => (locked === 0 || i === 0) && allowed(c) && fresh(c))
      if (pickAt < 0) pickAt = locked > 0 ? 0 : Math.max(0, bag.findIndex(allowed))
      if (locked > 0) locked--
      const [category] = bag.splice(pickAt, 1) as [Category]
      // That category's next fresh letter; it goes to the back of the queue, so the
      // category cycles through all its letters before repeating one.
      const queue = letters.get(category.id)!
      const at = Math.max(0, queue.findIndex((l) => !recent.has(l)))
      const [letter] = queue.splice(at, 1)
      queue.push(letter!)
      pile.push({ id: `${colour}-${pile.length}`, categoryId: category.id, categoryName: category.name, difficulty: colour, letter: letter! })
    }
    piles[colour] = pile
  }
  return piles
}
