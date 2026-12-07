/**
 * What a question's list of answers doesn't say on its own:
 *
 * - `also`: more right answers that aren't on the list. The list is what a crowd says most;
 *   `also` is everything else that's a fair answer ("Eagle", "Concorde", "Hot air balloon"
 *   for something that flies). They can be sent, but they're rare, so they bring the pink cow.
 *   Anything that's neither on the list nor in `also` can't be sent at all.
 *   Same form as the list: 'Answer/alias/alias'.
 * - `us`: how a US crowd would answer, as weights keyed by an answer's main text (from the
 *   list or `also`), summing to about 100. Players in US time zones are scored on these;
 *   everyone else on the list's own (UK) weights. An answer missing here is rare in the US.
 * - `open`: the right answers can't be listed (one word to describe something, a feeling,
 *   an opinion), so any real word can be sent, as before.
 */
export interface Extra {
  also: string[]
  us: Record<string, number>
  open?: boolean
}

/** Keyed by the question's exact text. */
export type Extras = Record<string, Extra>
