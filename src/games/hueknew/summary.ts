/**
 * Hue Knew, as the hub and the streak page see it, read from the game's own storage:
 * localStorage `hk1:p<number>` per puzzle ({ g: guesses, done, won }) and `hk1:g` for the
 * days all four daily puzzles were finished on the day. Four puzzles a day: day 1 is
 * puzzles 1-4, day 2 is 5-8, and so on.
 */

/** Day 1. */
const FIRST = new Date(2026, 11, 2)
/** Guesses per puzzle. */
export const MAX = 5
/** Puzzles per day. */
export const PER_DAY = 4

const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
/** The day number for a date (day 1 = 2 December 2026). */
export const dayNo = (d = new Date()) => Math.max(1, Math.round((dayStart(d).getTime() - FIRST.getTime()) / 864e5) + 1)
export const dateOf = (day: number) => new Date(2026, 11, 1 + day, 12)
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export interface HueDay {
  /** Day number. */
  no: number
  date: Date
  /** Of the day's four: how many are finished, and how many of those were solved. */
  finished: number
  solved: number
  /** Any guess made on any of the four. */
  started: boolean
  /** All four finished. */
  done: boolean
}

function dayOf(no: number): HueDay {
  let finished = 0
  let solved = 0
  let started = false
  for (let k = 0; k < PER_DAY; k++) {
    const s = read<{ g?: unknown[]; done?: boolean; won?: boolean }>(`hk1:p${(no - 1) * PER_DAY + 1 + k}`)
    if (Array.isArray(s?.g) && s.g.length) started = true
    if (s?.done) finished++
    if (s?.done && s.won) solved++
  }
  return { no, date: dateOf(no), finished, solved, started, done: finished === PER_DAY }
}

function played(): Set<string> {
  return new Set(read<{ played?: string[] }>('hk1:g')?.played ?? [])
}

/** Days in a row with all four finished on the day, ending today (or yesterday). */
function streakOf(set: Set<string>, now = new Date()): number {
  const d = dayStart(now)
  if (!set.has(iso(d))) d.setDate(d.getDate() - 1)
  let n = 0
  while (set.has(iso(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

/** "3 of 4 solved" once all four are finished, "2 of 4 played" part way, or null. */
export function hueResult(d: HueDay): string | null {
  if (d.done) return `${d.solved} of ${PER_DAY} solved`
  return d.started ? `${d.finished} of ${PER_DAY} played` : null
}

export function hueToday(now = new Date()) {
  return { ...dayOf(dayNo(now)), streak: streakOf(played(), now) }
}

export function huePastDays(count: number, now = new Date()): HueDay[] {
  const out: HueDay[] = []
  for (let n = dayNo(now) - 1; n >= 1 && out.length < count; n--) out.push(dayOf(n))
  return out
}

export function hueHistory(now = new Date()) {
  const set = played()
  const days = Array.from({ length: dayNo(now) }, (_, i) => ({ ...dayOf(i + 1), onTime: set.has(iso(dateOf(i + 1))) }))
  let best = 0
  let run = 0
  for (const d of days) {
    run = d.onTime ? run + 1 : 0
    best = Math.max(best, run)
  }
  return {
    days,
    streak: streakOf(set, now),
    bestStreak: best,
    /** Puzzles, not days. */
    played: days.reduce((n, d) => n + d.finished, 0),
    solved: days.reduce((n, d) => n + d.solved, 0),
    daysDone: days.filter((d) => d.done).length,
  }
}
