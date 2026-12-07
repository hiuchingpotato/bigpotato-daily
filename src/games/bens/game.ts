import type { Prompt } from '../herd/prompts'
import { matchInput } from '../mentality/match'
import { dayKey, daysSinceLaunch, puzzleNumber, questionsForDay, ROUNDS, shares } from '../mentality/mentality'

/**
 * Ben's Herd Mentality: the same daily game as Herd Mentality, in Ben's look.
 *
 * It plays the very same questions on the same day (questionsForDay), with the same
 * answer lists and the same forgiving matching. What's Ben's is the scoring:
 *
 *   - The herd's favourite (top answer): 100, and the herd grows.
 *   - The second favourite: half.
 *   - Anything else: nothing, and the Pink Cow moves in and halves your next round.
 *   - Every herd answer after your first is worth 1.5× the one before.
 */

export { ROUNDS }

export const BASE = 100
export const STEP = 1.5
/** Cows that join for your 1st, 2nd, 3rd… herd answer; second place brings one. */
export const GAIN = [2, 3, 4, 6, 8]
export const MAX_COWS = 24

export interface BenAnswer {
  name: string
  /** Share of the crowd who said it, in %. */
  pct: number
}

export interface BenQuestion {
  q: string
  prompt: Prompt
  /** Most popular first. */
  answers: BenAnswer[]
  /** The prompt's answer index for each of `answers`. */
  order: number[]
}

export function benQuestions(day: string): BenQuestion[] {
  return questionsForDay(day).map((prompt) => {
    const s = shares(prompt)
    const order = prompt.answers.map((_, i) => i).sort((a, b) => s[b]! - s[a]! || a - b)
    return { q: prompt.question, prompt, order, answers: order.map((i) => ({ name: prompt.answers[i]!.text, pct: s[i]! })) }
  })
}

/** Where what you typed lands in the herd's list (0 = the favourite), or -1 for nowhere. */
export function placeOf(q: BenQuestion, typed: string): number {
  const i = matchInput(q.prompt, typed).index
  return i < 0 ? -1 : q.order.indexOf(i)
}

export interface Scored {
  base: number
  mult: number
  points: number
  herd: number
  cow: boolean
  gain: number
}

/**
 * rank: 1 = the herd's favourite, 2 = second, anything else = Pink Cow.
 * herd: herd answers so far. cow: is the Pink Cow with you this round?
 */
export function scoreRound(rank: number, herd: number, cow: boolean): Scored {
  const mult = Math.pow(STEP, herd)
  const base = rank === 1 ? BASE : rank === 2 ? BASE / 2 : 0
  return {
    base,
    mult,
    points: Math.round(base * mult * (cow ? 0.5 : 1)),
    herd: herd + (rank === 1 ? 1 : 0),
    cow: !(rank === 1 || rank === 2),
    gain: rank === 1 ? GAIN[Math.min(herd, GAIN.length - 1)]! : rank === 2 ? 1 : 0,
  }
}

export const MAX_SCORE = Array.from({ length: ROUNDS }, (_, i) => Math.round(BASE * Math.pow(STEP, i))).reduce((a, b) => a + b, 0)

export interface Turn {
  typed: string
  idx: number
  rank: number
  held: boolean
  base: number
  mult: number
  points: number
}

export interface Play {
  score: number
  herd: number
  cows: number
  cow: boolean
  history: Turn[]
}

export const freshPlay = (): Play => ({ score: 0, herd: 0, cows: 1, cow: false, history: [] })

/** Play one answer on from `p`. */
export function step(p: Play, q: BenQuestion, typed: string): Play {
  const idx = placeOf(q, typed)
  const rank = idx < 0 ? 0 : idx + 1
  const r = scoreRound(rank, p.herd, p.cow)
  return {
    score: p.score + r.points,
    herd: r.herd,
    cow: r.cow,
    cows: Math.min(MAX_COWS, p.cows + r.gain),
    history: [...p.history, { typed, idx, rank, held: p.cow, base: r.base, mult: r.mult, points: r.points }],
  }
}

export function replay(questions: BenQuestion[], answers: string[]): Play {
  return answers.slice(0, questions.length).reduce((p, a, i) => step(p, questions[i]!, a), freshPlay())
}

// ─── Your games, on this device ─────────────────────────────────────────

const KEY = 'bens-herd:days'

export interface Saved {
  answers: string[]
  /** The day you finished it, so a catch-up game doesn't count towards the streak. */
  finishedOn: string | null
}

function readAll(): Record<string, Saved> {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Record<string, Saved>) : {}
  } catch {
    return {}
  }
}

export function savedFor(day: string): Saved | null {
  return readAll()[day] ?? null
}

export function saveAnswer(day: string, answer: string, now = new Date()): Saved {
  const all = readAll()
  const s = all[day] ?? { answers: [], finishedOn: null }
  if (s.answers.length < ROUNDS) s.answers.push(answer.trim())
  if (s.answers.length === ROUNDS && !s.finishedOn) s.finishedOn = dayKey(now)
  all[day] = s
  try {
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    // Private mode or storage full: the game still plays, it just won't remember.
  }
  return s
}

// ─── For the home page ──────────────────────────────────────────────────

export interface BenDay {
  day: string
  puzzle: number
  status: 'none' | 'playing' | 'done'
  onTime: boolean
  score: number | null
  herds: number
  pinks: number
}

function dayOf(day: string, saved: Saved | undefined): BenDay {
  const answers = saved?.answers ?? []
  const done = answers.length >= ROUNDS
  const p = answers.length ? replay(benQuestions(day), answers) : freshPlay()
  return {
    day,
    puzzle: puzzleNumber(day),
    status: done ? 'done' : answers.length ? 'playing' : 'none',
    onTime: done && saved?.finishedOn === day,
    score: done ? p.score : null,
    herds: p.history.filter((t) => t.rank === 1).length,
    pinks: p.history.filter((t) => t.rank !== 1 && t.rank !== 2).length,
  }
}

export function benHistory(now = new Date()): { days: BenDay[]; streak: number } {
  const all = readAll()
  const days = daysSinceLaunch(dayKey(now)).map((d) => dayOf(d, all[d]))
  let streak = 0
  const last = days.length - 1
  for (let i = days[last]?.onTime ? last : last - 1; i >= 0 && days[i]!.onTime; i--) streak++
  return { days, streak }
}

export function benToday(now = new Date()): BenDay & { streak: number } {
  const h = benHistory(now)
  return { ...h.days[h.days.length - 1]!, streak: h.streak }
}

export function benPastDays(count: number, now = new Date()): BenDay[] {
  return benHistory(now).days.slice(0, -1).reverse().slice(0, count)
}
