import { dateOf, dayNo, done, load, ROUNDS, streak, total } from './game'

/** Mandela Effect as the home page sees it, read from the game's own storage. */
export interface MandelaDay {
  no: number
  date: Date
  started: boolean
  done: boolean
  points: number
  right: number
}

function dayOf(no: number): MandelaDay {
  const s = load(no)
  return {
    no,
    date: dateOf(no),
    started: s.answers.length > 0,
    done: done(s),
    points: total(s),
    right: s.answers.filter((a) => a.correct).length,
  }
}

export function mandelaResult(d: MandelaDay): string | null {
  if (d.done) return `${d.right}/${ROUNDS} real · ${d.points} pts`
  return d.started ? 'In progress' : null
}

export function mandelaToday(now = new Date()) {
  return { ...dayOf(dayNo(now)), streak: streak(now) }
}

export function mandelaPastDays(count: number, now = new Date()): MandelaDay[] {
  const out: MandelaDay[] = []
  for (let n = dayNo(now) - 1; n >= 1 && out.length < count; n--) out.push(dayOf(n))
  return out
}
