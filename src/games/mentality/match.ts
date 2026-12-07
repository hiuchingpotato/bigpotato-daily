import { editDistance, normalise } from '../herd/herd'
import { PROMPTS, type Prompt } from '../herd/prompts'
import { QUESTIONS } from './questions'

/**
 * Matching what a player typed to one of a question's answers, forgivingly:
 *
 * - case, accents, punctuation, "the/a/an" and a plural s don't matter (normalise);
 * - the question's own words don't count: "caesar salad" for "Name a type of salad."
 *   is "Caesar", and "king charles" for "Name a famous Charles." is "King Charles";
 * - an answer said with extra words still counts: "Charles Dickens the author";
 * - small typos are forgiven on longer words, and bigger near-misses are offered back
 *   as "Do you mean …?" rather than counted.
 */

/** Words that only pad an answer out. */
const FILLER = new Set(['a', 'an', 'the', 'some', 'my', 'your', 'type', 'kind', 'sort', 'brand', 'make'])

const singular = (w: string) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w)

function words(s: string): string[] {
  return normalise(s).split(' ').filter(Boolean).map(singular)
}

/** The question's own words, which say nothing in an answer. */
function questionWords(prompt: Prompt): Set<string> {
  return new Set(words(prompt.question))
}

/** A phrase both whole and with the question's words and padding taken out, e.g. "caesar salad" → ["caesar salad", "caesar"]. */
function forms(phrase: string, skip: Set<string>): string[] {
  const all = words(phrase)
  const kept = all.filter((w) => !skip.has(w) && !FILLER.has(w))
  const out = [all.join(' ')]
  if (kept.length && kept.length < all.length) out.push(kept.join(' '))
  return out.filter(Boolean)
}

const squash = (s: string) => s.replace(/ /g, '')

/**
 * Nothing but the question's own words and padding: "jessica" for "Name a famous Jessica.",
 * "salad" for "Name a type of salad.". Not an answer yet, so nothing to suggest either.
 */
export function onlyQuestionWords(prompt: Prompt, input: string): boolean {
  const skip = questionWords(prompt)
  const all = words(input)
  return all.length > 0 && all.every((w) => skip.has(w) || FILLER.has(w))
}

/**
 * A word with its -ing / -ed taken off, so "running" is "run", "cycling" is "cycle" and
 * "lifted" is "lift": the same answer, said as a different part of speech.
 */
function stem(w: string): string {
  let s = w
  if (s.length > 5 && s.endsWith('ing')) s = s.slice(0, -3)
  else if (s.length > 4 && s.endsWith('ed')) s = s.slice(0, -2)
  else return s.replace(/e$/, '')
  if (/([^aeiou])\1$/.test(s)) s = s.slice(0, -1) // runn → run, swimm → swim
  return s.replace(/e$/, '')
}
const stems = (phrase: string) => phrase.split(' ').map(stem).join(' ')

/** How many typos a phrase this long can carry and still be what you meant. */
const forgiven = (n: string) => (n.length >= 9 ? 2 : n.length >= 5 ? 1 : 0)

export interface Match {
  /** Which answer, or -1 for none. */
  index: number
  /** Exactly one of its forms (after tidying), rather than a near-miss. */
  exact: boolean
}

export function matchInput(prompt: Prompt, input: string): Match {
  const skip = questionWords(prompt)
  const typed = forms(input, skip)
  if (!typed.length) return { index: -1, exact: false }
  const answers = prompt.answers.map((a) => [a.text, ...a.aliases].flatMap((f) => forms(f, skip)))

  // 1. Exactly an answer, with or without the question's words or spaces.
  for (const [i, fs] of answers.entries()) {
    for (const f of fs) if (typed.some((t) => t === f || squash(t) === squash(f))) return { index: i, exact: true }
  }
  // 1b. The same, said as another form of the word: "running" for Run, "cycling" for Cycle.
  for (const [i, fs] of answers.entries()) {
    for (const f of fs) if (typed.some((t) => stems(t) === stems(f))) return { index: i, exact: true }
  }

  // 2. An answer, with extra words around it ("charles dickens the author"). Longest answer wins.
  let best = { index: -1, len: 0 }
  for (const [i, fs] of answers.entries()) {
    for (const f of fs) {
      if (f.length < 3 || f.length <= best.len) continue
      if (typed.some((t) => ` ${t} `.includes(` ${f} `))) best = { index: i, len: f.length }
    }
  }
  if (best.index >= 0) return { index: best.index, exact: true }

  // 3. A small typo.
  const near = closest(answers, typed, forgiven)
  return near >= 0 ? { index: near, exact: false } : { index: -1, exact: false }
}

/**
 * How much of the start of a and b is the same whole words ("jessica " in "jessica bloggs" and
 * "jessica long"). A shared first name isn't evidence of a typo, so typo allowances are judged
 * on the rest.
 */
function sharedWords(a: string, b: string): number {
  let cut = 0
  for (let i = 0; i < a.length && i < b.length && a[i] === b[i]; i++) if (a[i] === ' ') cut = i + 1
  return cut
}

function closest(answers: string[][], typed: string[], reach: (n: string) => number): number {
  let best = { index: -1, d: Infinity }
  for (const [i, fs] of answers.entries()) {
    for (const f of fs) {
      for (const t of typed) {
        const cut = sharedWords(t, f)
        const allowed = Math.min(reach(t.slice(cut)), reach(f.slice(cut)))
        if (allowed === 0) continue
        const d = Math.min(editDistance(f, t), editDistance(squash(f), squash(t)))
        if (d <= allowed && d < best.d) best = { index: i, d }
      }
    }
  }
  return best.index
}

/**
 * "Do you mean …?" for what's typed so far: the answer it's a near-miss of, or null
 * if it's already spot on or isn't close to anything. Only ever suggests a whole
 * answer you've nearly typed, so it can't be used to fish for the list.
 */
export function suggestion(prompt: Prompt, input: string): string | null {
  if (normalise(input).length < 4 || onlyQuestionWords(prompt, input)) return null
  const m = matchInput(prompt, input)
  if (m.exact) return null
  if (m.index >= 0) return prompt.answers[m.index]!.text
  const skip = questionWords(prompt)
  const typed = forms(input, skip)
  const answers = prompt.answers.map((a) => [a.text, ...a.aliases].flatMap((f) => forms(f, skip)))
  const i = misspelt(answers, typed)
  return i >= 0 ? prompt.answers[i]!.text : null
}

/** Edit distance where two swapped letters ("wieght") are one slip, not two. Uncapped. */
function slips(a: string, b: string): number {
  const d: number[][] = []
  for (let i = 0; i <= a.length; i++) d[i] = [i]
  for (let j = 0; j <= b.length; j++) d[0]![j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i]![j] = Math.min(d[i]![j]!, d[i - 2]![j - 2]! + 1)
    }
  }
  return d[a.length]![b.length]!
}

/** How far off a spelling of an answer this long can be and still be recognised. */
const spellingReach = (n: number) => (n >= 12 ? 4 : n >= 9 ? 3 : n >= 6 ? 2 : n >= 4 ? 1 : 0)

/**
 * The answer that what's typed is a misspelling of ("toorshbrush" → Toothbrush), or -1.
 * Wider than the typo forgiveness in matchInput: this only ever offers the answer back,
 * it never counts it. Past a single slip the first letter has to be right, since that's
 * the one people rarely get wrong.
 */
function misspelt(answers: string[][], typed: string[]): number {
  let best = { index: -1, d: Infinity }
  for (const [i, fs] of answers.entries()) {
    for (const f of fs) {
      const fs2 = squash(f)
      for (const t of typed) {
        const ts = squash(t)
        const allowed = spellingReach(Math.min(ts.length, fs2.length) - squash(t.slice(0, sharedWords(t, f))).length)
        if (!allowed || Math.abs(ts.length - fs2.length) > allowed) continue
        const d = slips(ts, fs2)
        if (d > allowed || (d > 1 && ts[0] !== fs2[0])) continue
        if (d < best.d) best = { index: i, d }
      }
    }
  }
  return best.index
}

// ─── Gibberish ──────────────────────────────────────────────────────────

let BANK: { words: Set<string>; pairs: Set<string> } | null = null
/** Every word in the question bank, and every pair of letters in them: what English "looks like" here. */
function bank() {
  if (BANK) return BANK
  const split = (texts: string[]) =>
    texts
      .join(' ')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .split(/[^a-z]+/)
      .filter(Boolean)
  const all = [...QUESTIONS, ...PROMPTS]
  // Letter pairs come from the questions and the crowd's own lists only: the long lists of
  // other fair answers hold odd words (pawpaw) that would let keyboard mashing through.
  const core = split(all.flatMap((p) => [p.question, ...p.answers.filter((a) => !a.extra).flatMap((a) => [a.text, ...a.aliases])]))
  const words = new Set([...core, ...split(all.flatMap((p) => p.answers.filter((a) => a.extra).flatMap((a) => [a.text, ...a.aliases])))])
  const pairs = new Set<string>()
  for (const w of core) for (let i = 1; i < w.length; i++) pairs.add(w.slice(i - 1, i + 1))
  BANK = { words, pairs }
  return BANK
}

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const mashed = (w: string) =>
  ROWS.some((row) => {
    for (let i = 0; i + 5 <= row.length; i++) {
      const run = row.slice(i, i + 5)
      if (w.includes(run) || w.includes([...run].reverse().join(''))) return true
    }
    return false
  })

/** Does this one word look like a keyboard mash rather than a word or a name? */
export function looksLikeGibberish(word: string): boolean {
  const w = word.toLowerCase()
  if (!/^[a-z]+$/.test(w)) return false // numbers and the like are fine
  const { words, pairs: known } = bank()
  if (words.has(w)) return false // any word an answer or question uses is real
  if (/(.)\1\1\1/.test(w)) return true // "aaaa", "zzzzz"
  if (w.length >= 4 && !/[aeiouy]/.test(w)) return true // "sdfg", "hjkl"
  if (/[^aeiouy]{6}/.test(w)) return true
  if (mashed(w)) return true
  if (w.length < 3) return false
  let odd = 0
  for (let i = 1; i < w.length; i++) if (!known.has(w.slice(i - 1, i + 1))) odd++
  return odd >= 2
}

export type Check =
  /** Fine to send: an answer, or something real that just isn't on the list. */
  | { kind: 'ok' }
  /** Half-typed: offer the whole answer. */
  | { kind: 'unfinished'; answer: string }
  /** Misspelt: offer the answer it nearly is. */
  | { kind: 'misspelt'; answer: string }
  /** Doesn't look like words at all, and isn't near anything: let them have another go. */
  | { kind: 'gibberish' }
  /** Only the question's own words ("jessica" for a famous Jessica): which one? */
  | { kind: 'vague' }
  /** A real word, but not a fair answer to this question ("flit" for something that flies). */
  | { kind: 'unknown' }

/**
 * What to do when an answer is sent. Only an exact answer, or real-looking words that
 * aren't near any answer, go through. A half-typed or misspelt answer is offered back
 * ("Do you mean …?") to replace what was typed, and gibberish is turned away.
 */
export function check(prompt: Prompt, input: string): Check {
  if (!normalise(input)) return { kind: 'gibberish' }
  if (matchInput(prompt, input).exact) return { kind: 'ok' }
  if (onlyQuestionWords(prompt, input)) return { kind: 'vague' }
  const half = unfinished(prompt, input)
  if (half) return { kind: 'unfinished', answer: half }
  const near = suggestion(prompt, input)
  if (near) return { kind: 'misspelt', answer: near }
  const words = input.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(Boolean)
  if (!words.length || words.some(looksLikeGibberish)) return { kind: 'gibberish' }
  // Real words. Questions that know all their fair answers (extra/) only take one of those;
  // `open` ones, and any without the extra list, take anything real.
  const listsAll = prompt.answers.some((a) => a.extra) && !prompt.answers[0]?.open
  if (listsAll && matchInput(prompt, input).index < 0) return { kind: 'unknown' }
  return { kind: 'ok' }
}

/**
 * If what's typed looks like an answer that hasn't been finished ("chalkboa" for
 * Chalkboard, "charles dic" for Charles Dickens), that answer; otherwise null. Used to
 * stop a half-typed answer being submitted: the box shakes and offers the answer
 * instead. This wins over typo forgiveness ("cashe" is close enough to Cashew to count,
 * but it's clearly not finished); only an exact answer is never "unfinished".
 */
export function unfinished(prompt: Prompt, input: string): string | null {
  if (!normalise(input) || onlyQuestionWords(prompt, input)) return null
  if (matchInput(prompt, input).exact) return null
  const skip = questionWords(prompt)
  // Unsquashed, unsingularised words: "chalkboa" shouldn't lose its last letter to the plural rule.
  const raw = input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
  const typed = [raw, ...forms(input, skip)].map(squash)
  for (const a of prompt.answers) {
    for (const f of [a.text, ...a.aliases].flatMap((form) => [form, ...forms(form, skip)])) {
      const whole = squash(
        f
          .normalize('NFD')
          .replace(/[̀-ͯ]/g, '')
          .toLowerCase()
          .replace(/&/g, ' and ')
          .replace(/['’]/g, '')
          .replace(/[^a-z0-9]+/g, ' ')
          .trim(),
      )
      if (typed.some((t) => t.length >= 2 && t !== whole && whole.startsWith(t))) return a.text
    }
  }
  return null
}
