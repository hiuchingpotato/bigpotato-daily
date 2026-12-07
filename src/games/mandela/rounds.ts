import { c3po, fruitOfTheLoom, george, henry, kitkat, looney, monopoly, pikachu, skechers } from './art'

/** One side of a round: a picture, or a quote. */
export type Option = { kind: 'image'; svg: string; label: string } | { kind: 'quote'; line: string }

export interface Round {
  id: string
  /** Shown above the two options. */
  question: string
  /** What the round is about, for the summary and share card. */
  topic: string
  real: Option
  fake: Option
  /** One or two lines, shown once the player has picked. */
  fact: string
  /** Rough share of people who'd pick the real one. A demo estimate until there's real data. */
  crowd: number
  /** A real recording to play on the reveal, relative to public/. */
  clip?: { src: string; credit: string }
}

const img = (svg: string, label: string): Option => ({ kind: 'image', svg, label })
const say = (line: string): Option => ({ kind: 'quote', line })

/** Five demo days of three rounds, UK-leaning. Day N plays DAYS[(N - 1) % 5]. */
export const DAYS: Round[][] = [
  [
    {
      id: 'kitkat',
      topic: 'KitKat',
      question: 'Which is the real KitKat logo?',
      real: img(kitkat(false), 'KitKat'),
      fake: img(kitkat(true), 'Kit-Kat'),
      fact: 'There’s never been a hyphen. Plenty of brand names have one, so your brain adds it.',
      crowd: 41,
    },
    {
      id: 'vader',
      topic: 'The Empire Strikes Back',
      question: 'What does Darth Vader actually say?',
      real: say('No, I am your father.'),
      fake: say('Luke, I am your father.'),
      fact: 'He says “No, I am your father.” Out of context, the line needs a name, so people add “Luke”.',
      crowd: 24,
    },
    {
      id: 'monopoly',
      topic: 'Mr Monopoly',
      question: 'Which is the real Mr Monopoly?',
      real: img(monopoly(false), 'No monocle'),
      fake: img(monopoly(true), 'Monocle'),
      fact: 'He’s never worn a monocle. You may be thinking of Mr Peanut, who does.',
      crowd: 31,
    },
  ],
  [
    {
      id: 'pikachu',
      topic: 'Pikachu',
      question: 'Which is the real Pikachu’s tail?',
      real: img(pikachu(false), 'All yellow tip'),
      fake: img(pikachu(true), 'Black tip'),
      fact: 'The tail has a brown patch at the base but no black tip. The black tips are on its ears.',
      crowd: 36,
    },
    {
      id: 'mirror',
      topic: 'Snow White',
      question: 'In Disney’s Snow White (1937), what does the Queen say?',
      real: say('Magic mirror on the wall.'),
      fake: say('Mirror, mirror on the wall.'),
      fact: 'Disney’s Queen says “Magic mirror”. “Mirror, mirror” comes from English versions of the Grimm fairy tale.',
      crowd: 29,
    },
    {
      id: 'fruit',
      topic: 'Fruit of the Loom',
      question: 'Which is the real Fruit of the Loom logo?',
      real: img(fruitOfTheLoom(false), 'Just fruit'),
      fake: img(fruitOfTheLoom(true), 'With a horn of plenty'),
      fact: 'No cornucopia, and the company says there never was one. Lots of people swear they remember it.',
      crowd: 27,
    },
  ],
  [
    {
      id: 'c3po',
      topic: 'C-3PO',
      question: 'Which is the real C-3PO from the original Star Wars?',
      real: img(c3po(true), 'One silver leg'),
      fake: img(c3po(false), 'Gold all over'),
      fact: 'In the original trilogy his lower right leg is silver. Most people remember him as gold all over.',
      crowd: 22,
    },
    {
      id: 'apollo',
      topic: 'Apollo 13',
      question: 'What did the Apollo 13 crew radio to mission control?',
      real: say('Houston, we’ve had a problem.'),
      fake: say('Houston, we have a problem.'),
      fact: 'Jack Swigert said “we’ve had a problem here” and Jim Lovell repeated it. The 1995 film changed it.',
      crowd: 33,
      clip: { src: 'mandela/apollo13.mp3', credit: 'NASA, 14 April 1970 (public domain)' },
    },
    {
      id: 'henry',
      topic: 'Henry VIII',
      question: 'Which is Henry VIII’s famous portrait?',
      real: img(henry(false), 'Holding gloves'),
      fake: img(henry(true), 'Holding a turkey leg'),
      fact: 'No known portrait shows him with a turkey leg. In the famous Holbein pose he’s holding a pair of gloves.',
      crowd: 47,
    },
  ],
  [
    {
      id: 'looney',
      topic: 'Looney Tunes',
      question: 'Which is the real cartoon series?',
      real: img(looney(false), 'Looney Tunes'),
      fake: img(looney(true), 'Looney Toons'),
      fact: 'It’s Tunes, a nod to Disney’s Silly Symphonies. “Toons” feels right because they’re cartoons.',
      crowd: 52,
    },
    {
      id: 'casablanca',
      topic: 'Casablanca',
      question: 'Which line is actually in Casablanca?',
      real: say('Play it, Sam.'),
      fake: say('Play it again, Sam.'),
      fact: 'Ilsa says “Play it, Sam.” Nobody in the film says “Play it again, Sam”.',
      crowd: 30,
    },
    {
      id: 'george',
      topic: 'Curious George',
      question: 'Which is the real Curious George?',
      real: img(george(false), 'No tail'),
      fake: img(george(true), 'Curly tail'),
      fact: 'George has no tail, so strictly he’s an ape, even though the books call him a monkey.',
      crowd: 34,
    },
  ],
  [
    {
      id: 'skechers',
      topic: 'Skechers',
      question: 'Which is the real trainer brand?',
      real: img(skechers(false), 'Skechers'),
      fake: img(skechers(true), 'Sketchers'),
      fact: 'There’s no T. We spell it like “sketch”, so the brain puts one back.',
      crowd: 44,
    },
    {
      id: 'sherlock',
      topic: 'Sherlock Holmes',
      question: 'Which does Holmes say in Conan Doyle’s stories?',
      real: say('Elementary.'),
      fake: say('Elementary, my dear Watson.'),
      fact: 'The full phrase never appears in Conan Doyle’s stories. It came later, from films and other writers.',
      crowd: 38,
    },
    {
      id: 'clarice',
      topic: 'The Silence of the Lambs',
      question: 'How does Hannibal Lecter greet Clarice?',
      real: say('Good evening, Clarice.'),
      fake: say('Hello, Clarice.'),
      fact: 'He says “Good evening, Clarice.” “Hello, Clarice” comes from parodies and impressions.',
      crowd: 31,
    },
  ],
]
