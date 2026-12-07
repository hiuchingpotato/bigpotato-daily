import { describe, expect, it } from 'vitest'
import type { Prompt } from '../herd/prompts'
import { check, looksLikeGibberish, matchInput, suggestion, unfinished } from './match'

function prompt(question: string, answers: string[]): Prompt {
  return {
    id: 0,
    question,
    answers: answers.map((a, i) => {
      const [text, ...aliases] = a.split('/')
      return { text: text!, aliases, weight: answers.length - i }
    }),
  }
}

const salad = prompt('Name a type of salad.', ['Caesar', 'Greek', 'Potato', 'Fruit', 'Waldorf', 'Coleslaw'])
const charles = prompt('Name a famous Charles.', ['King Charles/prince charles', 'Charles Dickens/dickens', 'Charles Darwin/darwin'])
const crisps = prompt('Name a crisp flavour.', ['Salt and vinegar', 'Cheese and onion', 'Ready salted/plain'])

describe('matching', () => {
  it('ignores the question’s own words: "caesar salad" is Caesar', () => {
    expect(matchInput(salad, 'Caesar salad')).toEqual({ index: 0, exact: true })
    expect(matchInput(salad, 'a greek salad')).toEqual({ index: 1, exact: true })
    expect(matchInput(salad, 'Potato salads')).toEqual({ index: 2, exact: true })
  })

  it('forgives small typos, with or without the extra word', () => {
    expect(matchInput(salad, 'cesar').index).toBe(0)
    expect(matchInput(salad, 'cesar salad').index).toBe(0)
    expect(matchInput(salad, 'cesar').exact).toBe(false)
  })

  it('finds an answer with extra words around it', () => {
    expect(matchInput(charles, 'Charles Dickens the author').index).toBe(1)
    expect(matchInput(charles, 'King Charles III').index).toBe(0)
    expect(matchInput(charles, 'darwin').index).toBe(2)
  })

  it('keeps answers made of the question’s words', () => {
    expect(matchInput(crisps, 'salt & vinegar').index).toBe(0)
    expect(matchInput(crisps, 'plain').index).toBe(2)
  })

  it('doesn’t match something else, or the category on its own', () => {
    expect(matchInput(salad, 'Nicoise').index).toBe(-1)
    expect(matchInput(salad, 'salad').index).toBe(-1)
    expect(matchInput(salad, '').index).toBe(-1)
  })
})

describe('"Do you mean …?"', () => {
  it('offers the answer for a near-miss', () => {
    expect(suggestion(salad, 'cesar')).toBe('Caesar')
    expect(suggestion(salad, 'waldorph')).toBe('Waldorf')
    expect(suggestion(charles, 'charles dikkens')).toBe('Charles Dickens')
  })

  it('stays quiet when it’s already right, too short, or nowhere near', () => {
    expect(suggestion(salad, 'Caesar salad')).toBeNull()
    expect(suggestion(salad, 'gre')).toBeNull()
    expect(suggestion(salad, 'tuna')).toBeNull()
  })
})

describe('unfinished answers', () => {
  const noise = prompt('What noise gives you the heebie-jeebies?', ['Nails on a chalkboard/chalkboard/blackboard', 'Loud chewing/chewing', 'Snoring'])

  it('spots a half-typed answer and offers it', () => {
    expect(unfinished(noise, 'chalkboa')).toBe('Nails on a chalkboard')
    expect(unfinished(charles, 'Charles Dic')).toBe('Charles Dickens')
    expect(unfinished(salad, 'wal')).toBe('Waldorf')
    // Close enough to count as a typo, but still clearly half-typed.
    expect(unfinished(salad, 'waldor')).toBe('Waldorf')
  })

  it('lets finished answers through, even ones that start a longer answer', () => {
    expect(unfinished(noise, 'chalkboard')).toBeNull()
    expect(unfinished(crisps, 'cheese and onion')).toBeNull()
    expect(unfinished(salad, 'greek salad')).toBeNull()
    expect(unfinished(salad, 'cesar')).toBeNull()
  })

  it('doesn’t block answers that aren’t the start of anything', () => {
    expect(unfinished(salad, 'nicoise')).toBeNull()
    expect(unfinished(salad, '')).toBeNull()
  })
})

describe('sending an answer', () => {
  const bathroom = prompt('Name something you’d find in a bathroom.', ['Toilet', 'Toothbrush', 'Bath', 'Shower', 'Towel'])

  it('sends an exact answer, or real words that just aren’t on the list', () => {
    expect(check(bathroom, 'toothbrush')).toEqual({ kind: 'ok' })
    expect(check(bathroom, 'bathrobe')).toEqual({ kind: 'ok' })
    expect(check(bathroom, 'loofah')).toEqual({ kind: 'ok' })
    expect(check(charles, 'Charles Xavier')).toEqual({ kind: 'ok' })
  })

  it('offers the answer for a misspelling, even a bad one', () => {
    expect(check(bathroom, 'toorshbrush')).toEqual({ kind: 'misspelt', answer: 'Toothbrush' })
    expect(check(bathroom, 'toilit')).toEqual({ kind: 'misspelt', answer: 'Toilet' })
    expect(check(bathroom, 'towl')).toEqual({ kind: 'misspelt', answer: 'Towel' })
  })

  it('offers the whole answer for a half-typed one', () => {
    expect(check(bathroom, 'toothbr')).toEqual({ kind: 'unfinished', answer: 'Toothbrush' })
  })

  it('turns gibberish away', () => {
    for (const g of ['asdfgh', 'sdfkjsdf', 'jjjj', 'hjgfjhg', 'kdkdkd', 'qwpoeiru', 'xqzvk zzzzz']) {
      expect(check(bathroom, g)).toEqual({ kind: 'gibberish' })
    }
  })

  it('never calls a real word or name gibberish', () => {
    for (const w of ['rhythm', 'strengths', 'nguyen', 'schwarzenegger', 'tchaikovsky', 'gnocchi', 'xbox', 'liberty', 'aaargh', 'sxsw']) {
      expect(looksLikeGibberish(w)).toBe(false)
    }
  })
})

describe('other forms of the same word', () => {
  const gym = prompt('Name something you do at the gym.', ['Lift weights/weights/lifting', 'Run/treadmill', 'Cycle/spin', 'Swim', 'Stretch'])

  it('counts "running", "cycling", "swimming" and "stretching" as the answer', () => {
    expect(matchInput(gym, 'running')).toEqual({ index: 1, exact: true })
    expect(matchInput(gym, 'cycling')).toEqual({ index: 2, exact: true })
    expect(matchInput(gym, 'swimming')).toEqual({ index: 3, exact: true })
    expect(matchInput(gym, 'stretching')).toEqual({ index: 4, exact: true })
    expect(matchInput(gym, 'lifting')).toEqual({ index: 0, exact: true })
    expect(check(gym, 'lifting')).toEqual({ kind: 'ok' })
  })

  it('doesn’t stretch short words', () => {
    expect(matchInput(salad, 'greeking').index).not.toBe(0)
  })
})

describe('the real bank', () => {
  it('knows Gino D’Acampo is a TV chef, however it’s typed', async () => {
    const { QUESTIONS } = await import('./questions')
    const chef = QUESTIONS.find((q) => q.question === 'Name a TV chef.')!
    const gino = chef.answers.findIndex((a) => a.text === "Gino D'Acampo")
    expect(gino).toBeGreaterThan(0)
    for (const t of ["Gino D'Acampo", 'gino dacampo', 'Gino D Acampo', 'gino']) expect(matchInput(chef, t)).toEqual({ index: gino, exact: true })
    expect(check(chef, 'geno dacompo')).toEqual({ kind: 'misspelt', answer: "Gino D'Acampo" })
  })

  it('only takes things that fit the question: a real word isn’t enough', async () => {
    const { QUESTIONS } = await import('./questions')
    const flies = QUESTIONS.find((q) => q.question === 'Name something that flies.')!
    expect(check(flies, 'flit')).toEqual({ kind: 'unknown' })
    expect(check(flies, 'toaster')).toEqual({ kind: 'unknown' })
    expect(check(flies, 'eagle')).toEqual({ kind: 'ok' })
    expect(flies.answers[matchInput(flies, 'eagle').index]!.extra).toBe(true)
  })

  it('a shared first name isn’t a typo: Jessica Bloggs isn’t Jessica Long', async () => {
    const { QUESTIONS } = await import('./questions')
    const jess = QUESTIONS.find((q) => q.question === 'Name a famous Jessica.')!
    expect(matchInput(jess, 'jessica bloggs').index).toBe(-1)
    expect(check(jess, 'jessica bloggs')).toEqual({ kind: 'unknown' })
    expect(check(jess, 'jessica ennis')).toEqual({ kind: 'ok' })
  })
})

describe('just the question’s own words', () => {
  const jessica = prompt('Name a famous Jessica.', ['Jessica Alba/alba', 'Jessica Simpson/simpson', 'Jessie J'])

  it('suggests nothing for "jessica" on its own, and asks which one', () => {
    expect(suggestion(jessica, 'jessica')).toBeNull()
    expect(suggestion(jessica, 'Jessica ')).toBeNull()
    expect(unfinished(jessica, 'jessica')).toBeNull()
    expect(check(jessica, 'jessica')).toEqual({ kind: 'vague' })
    expect(check(salad, 'a salad')).toEqual({ kind: 'vague' })
  })

  it('carries on as normal once there’s more', () => {
    expect(check(jessica, 'jessica alba')).toEqual({ kind: 'ok' })
    expect(suggestion(jessica, 'jessica albba')).toBe('Jessica Alba')
    expect(check(jessica, 'jessie j')).toEqual({ kind: 'ok' })
  })
})
