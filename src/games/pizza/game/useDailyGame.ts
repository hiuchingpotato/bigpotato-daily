import { useCallback, useEffect, useMemo, useState } from 'react'
import { TIMER_ENABLED } from '../config'
import { load, save } from '../lib/storage'
import { COLUMNS, generatePiles } from './daily'
import { emptySlice, isComplete, place, ROUND_SECONDS, SKIP_PENALTY_SECONDS, slotFor } from './slice'
import type { Difficulty, Prompt, Slice } from './types'
import { matchAnswer } from './validate'

export interface GameState {
  dayKey: string
  startedAt: number | null
  /**
   * The three cards on the table, one per difficulty (Easy, Medium, Hard, as COLUMNS):
   * each an index into that difficulty's pile, or -1 once the pile runs dry.
   */
  visible: number[]
  /** The next card in each difficulty's pile. */
  nextCard: number[]
  slice: Slice
  used: string[]
  penalty: number
  finished: boolean
  secondsLeftAtFinish: number
  /** How long the game took, in seconds, once it's finished (missing on games saved before the clock). */
  secondsTaken?: number
  /** 0 for the day's puzzle; replays get a fresh deal. */
  round: number
}

export type SubmitResult =
  | { ok: true; prompt: Prompt; answer: string }
  | { ok: false; reason: 'used' | 'nope' | 'empty' }

type Piles = Record<Difficulty, Prompt[]>

const DIFFICULTY_RANK = { red: 0, yellow: 1, green: 2 } as const

/** The first card of each pile on the table, with no two sharing a letter. */
export function deal(piles: Piles): Pick<GameState, 'visible' | 'nextCard'> {
  let table: Pick<GameState, 'visible' | 'nextCard'> = { visible: COLUMNS.map(() => -1), nextCard: COLUMNS.map(() => 0) }
  COLUMNS.forEach((_, col) => (table = drawInto(table, col, piles)))
  return table
}

function freshState(dayKey: string, piles: Piles, round = 0): GameState {
  return {
    dayKey,
    round,
    startedAt: null,
    ...deal(piles),
    slice: emptySlice(),
    used: [],
    penalty: 0,
    finished: false,
    secondsLeftAtFinish: 0,
  }
}

function secondsLeft(s: GameState, now: number): number {
  if (!TIMER_ENABLED) return 0
  if (s.finished) return s.secondsLeftAtFinish
  if (s.startedAt === null) return ROUND_SECONDS
  return Math.max(0, ROUND_SECONDS - (now - s.startedAt) / 1000 - s.penalty)
}

function finish(s: GameState, now: number): GameState {
  const secondsTaken = s.startedAt === null ? 0 : Math.max(0, Math.round((now - s.startedAt) / 1000))
  return { ...s, finished: true, secondsLeftAtFinish: Math.floor(secondsLeft(s, now)), secondsTaken }
}

/** Seconds since the game started, counting up; frozen once it's finished. Null for older games that never recorded it. */
function secondsSoFar(s: GameState, now: number): number | null {
  if (s.finished) return s.secondsTaken ?? null
  if (s.startedAt === null) return 0
  return Math.max(0, (now - s.startedAt) / 1000)
}

/** Ends the game if the slice is full, or no difficulty with room has a card left to play. */
function settle(s: GameState, piles: Piles, now: number): GameState {
  if (isComplete(s.slice)) return finish(s, now)
  const canPlay = COLUMNS.some(
    (colour, col) => slotFor(s.slice, colour) !== -1 && (s.visible[col]! >= 0 || s.nextCard[col]! < piles[colour].length),
  )
  return canPlay ? s : finish(s, now)
}

/**
 * Replaces the card in column `col` with the next card of the same difficulty, passing
 * over any whose letter is already on the table so the three letters stay different.
 */
export function drawInto(s: Pick<GameState, 'visible' | 'nextCard'>, col: number, piles: Piles): Pick<GameState, 'visible' | 'nextCard'> {
  const pile = piles[COLUMNS[col]!]
  const taken = new Set(s.visible.flatMap((i, c) => (c !== col && i >= 0 ? [piles[COLUMNS[c]!][i]!.letter] : [])))
  let k = s.nextCard[col]!
  while (k < pile.length && taken.has(pile[k]!.letter)) k++
  const visible = [...s.visible]
  const nextCard = [...s.nextCard]
  visible[col] = k < pile.length ? k : -1
  nextCard[col] = Math.min(pile.length, k + 1)
  return { visible, nextCard }
}

/** Games saved before the one-pile-per-difficulty deal: keep the slice, re-deal the table. */
function restore(saved: Partial<GameState>, fresh: GameState): GameState {
  const state = { ...fresh, ...saved }
  if (!Array.isArray(saved.nextCard) || saved.visible?.length !== COLUMNS.length) return { ...state, visible: fresh.visible, nextCard: fresh.nextCard }
  return state
}

export function useDailyGame(dayKey: string) {
  const storageKey = `pfp:game:${dayKey}`
  const pilesFor = (round: number) => generatePiles(round ? `${dayKey}~${round}` : dayKey)
  const [state, setState] = useState<GameState>(() => {
    const saved = load<Partial<GameState>>(storageKey, {})
    return restore(saved, freshState(dayKey, pilesFor(saved.round ?? 0), saved.round ?? 0))
  })
  const round = state.round
  const piles = useMemo(() => generatePiles(round ? `${dayKey}~${round}` : dayKey), [dayKey, round])
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => save(storageKey, state), [storageKey, state])

  // The clock keeps running from `startedAt`, so reloading the page doesn't pause it. It
  // ticks with the countdown off too, for the count-up clock.
  useEffect(() => {
    if (state.startedAt === null || state.finished) return
    const id = setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (TIMER_ENABLED) setState((s) => (!s.finished && secondsLeft(s, t) <= 0 ? finish(s, t) : s))
    }, 200)
    return () => clearInterval(id)
  }, [state.startedAt, state.finished])

  const timeLeft = secondsLeft(state, now)
  const elapsed = secondsSoFar(state, now)

  const start = useCallback(() => {
    setState((s) => (s.startedAt === null ? { ...s, startedAt: Date.now() } : s))
    setNow(Date.now())
  }, [])

  const submit = useCallback(
    (input: string): SubmitResult => {
      const s = state
      if (s.finished || s.startedAt === null) return { ok: false, reason: 'empty' }
      if (!input.trim()) return { ok: false, reason: 'empty' }

      // Like shouting in the real game: the answer counts for whichever card it fits.
      // If it fits several, take the hardest (highest scoring) one.
      const order = s.visible
        .map((index, pos) => ({ prompt: index >= 0 ? piles[COLUMNS[pos]!][index]! : null, pos }))
        .filter((c): c is { prompt: Prompt; pos: number } => !!c.prompt && slotFor(s.slice, c.prompt.difficulty) !== -1)
        .sort((a, b) => DIFFICULTY_RANK[a.prompt.difficulty] - DIFFICULTY_RANK[b.prompt.difficulty])

      // An exact answer for any card beats a typo-forgiven one for a harder card.
      const tries = [false, true].flatMap((typos) => order.map((c) => ({ ...c, typos })))

      let sawUsed = false
      for (const { prompt, pos, typos } of tries) {
        const answer = matchAnswer(prompt.categoryId, prompt.letter, input, typos)
        if (!answer) continue
        const usedKey = `${prompt.categoryId}:${answer}`
        if (s.used.includes(usedKey)) {
          sawUsed = true
          continue
        }
        const t = Date.now()
        const at = Math.round((t - s.startedAt) / 1000)
        const next: GameState = {
          ...s,
          ...drawInto(s, pos, piles),
          slice: place(s.slice, { prompt, answer, at }),
          used: [...s.used, usedKey],
        }
        setState(settle(next, piles, t))
        return { ok: true, prompt, answer }
      }
      return { ok: false, reason: sawUsed ? 'used' : 'nope' }
    },
    [state, piles],
  )

  /** Shuffle a card away for the next one of the same difficulty. */
  const skip = useCallback(
    (pos: number) => {
      setState((s) => {
        if (s.finished || s.startedAt === null || s.visible[pos]! < 0) return s
        return settle({ ...s, ...drawInto(s, pos, piles), penalty: s.penalty + (TIMER_ENABLED ? SKIP_PENALTY_SECONDS : 0) }, piles, Date.now())
      })
    },
    [piles],
  )

  /** Ends the game now with whatever is in the slice. */
  const end = useCallback(() => setState((s) => (s.finished || s.startedAt === null ? s : finish(s, Date.now()))), [])

  /** Starts a new game straight away with a fresh deal. */
  const playAgain = useCallback(
    () =>
      setState((s) => {
        const round = s.round + 1
        return { ...freshState(dayKey, generatePiles(`${dayKey}~${round}`), round), startedAt: Date.now() }
      }),
    [dayKey],
  )

  const visiblePrompts = state.visible.map((i, col) => (i >= 0 ? piles[COLUMNS[col]!][i]! : null))

  return { state, piles, visiblePrompts, timeLeft, elapsed, start, submit, skip, end, playAgain }
}
