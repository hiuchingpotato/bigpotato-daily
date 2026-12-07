import { DAYS, type Round } from './rounds'

/**
 * Mandela Effect: three rounds a day, pick which of two versions is real.
 *
 * Scoring, per round:
 * - Wrong: 0.
 * - Right: 100, plus a speed bonus of up to 50 that runs down to 0 over the round's
 *   window (10s for pictures, 15s for quotes, which take longer to read).
 * - Right answers in a row are worth more: x1.2 for the second, x1.5 for the third.
 * - "I'm sure" doubles the round if right, and costs 50 if wrong.
 * A perfect day is (150 + 180 + 225) x 2 = 1,110.
 *
 * Saved in localStorage: `me1:d<day>` per day, `me1:g` for the days finished on the day.
 */

/** Day 1. Set four days before the demo went in, so all five demo days can be played now. */
const FIRST = new Date(2026, 11, 3)
export const ROUNDS = 3
export const BASE = 100
export const SPEED_MAX = 50
export const SURE_LOSS = 50
const STREAK_MULT = [1, 1.2, 1.5]

const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
export const dayNo = (d = new Date()) => Math.max(1, Math.round((dayStart(d).getTime() - FIRST.getTime()) / 864e5) + 1)
export const dateOf = (day: number) => new Date(FIRST.getFullYear(), FIRST.getMonth(), FIRST.getDate() + day - 1, 12)
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const roundsFor = (day: number): Round[] => DAYS[(day - 1) % DAYS.length]!

export const windowFor = (r: Round) => (r.real.kind === 'quote' ? 15 : 10)

export interface Answer {
  id: string
  correct: boolean
  /** Time to pick, in ms. */
  ms: number
  sure: boolean
  points: number
}

export interface DayState {
  answers: Answer[]
}

/** Right answers in a row just before this round. */
export function runBefore(answers: Answer[]): number {
  let n = 0
  for (let i = answers.length - 1; i >= 0 && answers[i]!.correct; i--) n++
  return n
}

export function speedBonus(ms: number, windowS: number): number {
  return Math.round(SPEED_MAX * Math.max(0, 1 - ms / (windowS * 1000)))
}

export function score(o: { correct: boolean; ms: number; sure: boolean; run: number; windowS: number }): number {
  if (!o.correct) return o.sure ? -SURE_LOSS : 0
  const mult = STREAK_MULT[Math.min(o.run, STREAK_MULT.length - 1)]!
  const pts = Math.round((BASE + speedBonus(o.ms, o.windowS)) * mult)
  return o.sure ? pts * 2 : pts
}

export const total = (s: DayState) => s.answers.reduce((n, a) => n + a.points, 0)
export const done = (s: DayState) => s.answers.length >= ROUNDS

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function load(day: number): DayState {
  const s = read<DayState>(`me1:d${day}`)
  return { answers: Array.isArray(s?.answers) ? s.answers : [] }
}

export function save(day: number, s: DayState, now = new Date()): void {
  try {
    localStorage.setItem(`me1:d${day}`, JSON.stringify(s))
    if (done(s) && day === dayNo(now)) {
      const set = playedDays()
      set.add(iso(now))
      localStorage.setItem('me1:g', JSON.stringify({ played: [...set] }))
    }
  } catch {
    /* private mode: the game still plays, it just won't remember */
  }
}

export function playedDays(): Set<string> {
  return new Set(read<{ played?: string[] }>('me1:g')?.played ?? [])
}

/** Days in a row finished on the day, ending today (or yesterday). */
export function streak(now = new Date()): number {
  const set = playedDays()
  const d = dayStart(now)
  if (!set.has(iso(d))) d.setDate(d.getDate() - 1)
  let n = 0
  while (set.has(iso(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

/** "✅ ❌ ✅🔒", one per round, with a padlock where the player said they were sure. */
export function marks(answers: Answer[]): string {
  return answers.map((a) => `${a.correct ? '✅' : '❌'}${a.sure ? '🔒' : ''}`).join(' ')
}

export function shareText(day: number, s: DayState, url: string): string {
  const right = s.answers.filter((a) => a.correct).length
  return `🥔 Mandela Effect #${day}\n${marks(s.answers)}\n${right}/${ROUNDS} real · ${total(s)} pts\n${url}`
}
