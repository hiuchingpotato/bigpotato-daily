/**
 * Word Wheel, as the hub and the streak page see it. Read from the game's own storage
 * (localStorage `ww1:p<number>` per puzzle, `ww1:g` for the days played), plus the
 * puzzle list for how many words each puzzle has.
 */

/** Puzzle No. 1. */
const FIRST = new Date(2026, 10, 1)
const ART = `${import.meta.env.BASE_URL}wordwheel/`

export const RANKS: [number, string][] = [
  [0, 'Seed potato'],
  [0.1, 'New potato'],
  [0.25, 'Jacket potato'],
  [0.45, 'Hot potato'],
  [0.65, 'Mash master'],
  [0.85, 'Big potato'],
  [1, 'Top spud'],
]

const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
export const puzzleNo = (d = new Date()) => Math.round((dayStart(d).getTime() - FIRST.getTime()) / 864e5) + 1
export const dateOf = (no: number) => new Date(2026, 10, no, 12)
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export interface WheelDay {
  no: number
  date: Date
  found: number
  revealed: number
  total: number
  done: boolean
  /** The rank reached, once any word's found. */
  rank: string | null
}

export interface WheelSummary {
  today: WheelDay
  past: WheelDay[]
  streak: number
}

export interface WheelHistory {
  days: (WheelDay & { played: boolean })[]
  streak: number
  bestStreak: number
  finished: number
  topSpuds: number
}

let puzzles: Promise<{ words: string[] }[]> | null = null
function puzzleList() {
  puzzles ??= fetch(`${ART}puzzles.json`).then((r) => {
    if (!r.ok) throw new Error(`puzzles.json: HTTP ${r.status}`)
    return r.json()
  })
  return puzzles
}

function rankFor(found: number, total: number): string {
  let r = RANKS[0]![1]
  for (const [t, name] of RANKS) if (found / total >= t - 1e-9) r = name
  return r
}

function dayOf(no: number, list: { words: string[] }[]): WheelDay {
  const s = read<{ found?: string[]; revealed?: string[]; done?: boolean }>(`ww1:p${no}`)
  const total = list[(no - 1) % list.length]!.words.length
  const found = s?.found?.length ?? 0
  return { no, date: dateOf(no), found, revealed: s?.revealed?.length ?? 0, total, done: !!s?.done, rank: found ? rankFor(found, total) : null }
}

function played(): Set<string> {
  return new Set(read<{ played?: string[] }>('ww1:g')?.played ?? [])
}

/** Days in a row with a word found on the day's own puzzle, ending today (or yesterday). */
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

export async function wheelSummary(pastCount: number, now = new Date()): Promise<WheelSummary> {
  const list = await puzzleList()
  const no = puzzleNo(now)
  const past: WheelDay[] = []
  for (let n = no - 1; n >= 1 && past.length < pastCount; n--) past.push(dayOf(n, list))
  return { today: dayOf(no, list), past, streak: streakOf(played(), now) }
}

export async function wheelHistory(now = new Date()): Promise<WheelHistory> {
  const list = await puzzleList()
  const set = played()
  const days = Array.from({ length: puzzleNo(now) }, (_, i) => ({ ...dayOf(i + 1, list), played: set.has(iso(dateOf(i + 1))) }))
  let best = 0
  let run = 0
  for (const d of days) {
    run = d.played ? run + 1 : 0
    best = Math.max(best, run)
  }
  return {
    days,
    streak: streakOf(set, now),
    bestStreak: best,
    finished: days.filter((d) => d.done).length,
    topSpuds: days.filter((d) => d.total > 0 && d.found === d.total).length,
  }
}
