import { MORE_PUZZLES } from './puzzles-more'

/**
 * Hue Knew's puzzles. Four are played each day, in this order, then round again: the
 * artifact's first 20 (days 1-5), then the 100 in puzzles-more.ts (days 6-30).
 *
 * a: the answer shown · alt: other answers accepted (nicknames, spellings) · cat and
 * clue: clues 1 and 2 · fact: shown after · c: [colour, share] pairs, biggest share
 * first, drawn as stripes in proportion. Colours are close on-screen matches, chosen
 * for a quiz.
 */
export interface Puzzle {
  a: string
  alt: string[]
  cat: string
  clue: string
  fact: string
  c: [string, number][]
}

const FIRST_PUZZLES: Puzzle[] = [
  { a: 'IKEA', alt: [], cat: 'Shop', clue: 'Founded in Sweden in 1943. Bring an Allen key.',
    fact: 'The blue and yellow are the colours of the Swedish flag.',
    c: [['#0058A3', 62], ['#FFDB00', 38]] },
  { a: 'Traffic lights', alt: ['traffic light', 'traffic signals', 'traffic signal', 'stop lights', 'stop light', 'stoplight', 'stoplights'],
    cat: 'On the road', clue: "There's a set at almost every busy junction.",
    fact: 'The first one went up outside the Houses of Parliament in 1868. It was gas-lit, and it exploded a few weeks later.',
    c: [['#1D1D1B', 34], ['#E2231A', 22], ['#FFB300', 22], ['#00A651', 22]] },
  { a: 'Cadbury', alt: ['cadburys', 'dairy milk', 'cadbury dairy milk', 'cadburys dairy milk'], cat: 'Chocolate',
    clue: 'A glass and a half of full cream milk in every bar.',
    fact: 'Cadbury has spent years in court trying to trademark its shade of purple, Pantone 2685C. So far it has lost.',
    c: [['#3D1A78', 84], ['#FFFFFF', 16]] },
  { a: 'Spotify', alt: [], cat: 'App', clue: 'Your Wrapped arrives in early December.',
    fact: 'Daniel Ek and Martin Lorentzon started it in Stockholm in 2006.',
    c: [['#191414', 62], ['#1DB954', 38]] },
  { a: "Rubik's Cube", alt: ['rubiks', 'rubik cube', 'rubik', 'rubix cube', 'rubix', 'rubics cube', 'magic cube'], cat: 'Toy',
    clue: 'Invented in Budapest in 1974.',
    fact: 'It took Ernő Rubik about a month to solve his own puzzle. The fastest solvers now need about 3 seconds.',
    c: [['#FFFFFF', 1], ['#FFD500', 1], ['#B71234', 1], ['#FF5800', 1], ['#0046AD', 1], ['#009B48', 1]] },
  { a: "McDonald's", alt: ['mcdonald', 'macdonalds', 'maccies', 'maccas', 'mackies', 'mickey ds', 'mcds', 'mcd', 'golden arches'],
    cat: 'Restaurant', clue: 'Opened its first UK branch in Woolwich in 1974.',
    fact: 'Since 2009, lots of its European branches have swapped the red for a dark green.',
    c: [['#DA291C', 58], ['#FFC72C', 42]] },
  { a: 'Tiffany & Co.', alt: ['tiffany co', 'tiffany', 'tiffanys', 'tiffany blue'], cat: 'Jeweller',
    clue: 'Audrey Hepburn had breakfast outside its New York shop.',
    fact: 'Tiffany Blue is a registered trademark. Its Pantone number is 1837, the year the company was founded.',
    c: [['#81D8D0', 84], ['#FFFFFF', 16]] },
  { a: 'Jamaica', alt: ['jamaican flag', 'flag of jamaica', 'jamaican'], cat: 'Flag', clue: 'Its capital is Kingston.',
    fact: "It's the only national flag with no red, white or blue in it.",
    c: [['#009B3A', 40], ['#FED100', 22], ['#000000', 38]] },
  { a: 'Snooker', alt: ['snooker balls', 'snooker table', 'snooker ball'], cat: 'Sport',
    clue: 'The world championship is played at the Crucible in Sheffield.',
    fact: 'The colours are worth 2 to 7 points, in this order: yellow, green, brown, blue, pink, black.',
    c: [['#0E6B3A', 36], ['#C8102E', 24], ['#FFD100', 6], ['#00843D', 6], ['#6B3E26', 6], ['#0057B8', 6], ['#F49AC1', 6], ['#111111', 6], ['#F4F2EA', 4]] },
  { a: 'Heinz Beanz', alt: ['heinz beans', 'heinz baked beans', 'heinz baked beanz', 'heinz', 'baked beans', 'beanz', 'beans'], cat: 'Food',
    clue: 'Usually served on toast.',
    fact: '"Beanz Meanz Heinz" was first used in 1967.',
    c: [['#00A3AD', 60], ['#E35205', 26], ['#FFFFFF', 14]] },
  { a: 'Google', alt: ['alphabet', 'google chrome', 'chrome'], cat: 'Tech company',
    clue: 'Its name is a play on googol: a 1 followed by 100 zeros.',
    fact: "The logo runs through primary colours until the green L, put there to show Google doesn't follow the rules.",
    c: [['#4285F4', 30], ['#EA4335', 24], ['#FBBC05', 20], ['#34A853', 26]] },
  { a: 'Battenberg', alt: ['battenberg cake', 'battenburg', 'battenburg cake'], cat: 'Cake',
    clue: 'Said to be named after an 1884 royal wedding.',
    fact: 'Slice it and you get a pink and yellow chequerboard, wrapped in marzipan.',
    c: [['#F3A5B8', 36], ['#F6D25E', 36], ['#EEDCAA', 28]] },
  { a: 'Netflix', alt: [], cat: 'Streaming service', clue: 'Founded in 1997 to rent out DVDs by post.',
    fact: 'The DVDs went out in red envelopes.',
    c: [['#141414', 70], ['#E50914', 30]] },
  { a: 'London Underground', alt: ['underground', 'tube', 'london tube', 'tube sign', 'tfl', 'transport for london', 'roundel', 'tube roundel', 'underground sign'],
    cat: 'Transport', clue: "Opened in 1863, the world's first underground railway.",
    fact: 'The roundel first appeared on station platforms in 1908.',
    c: [['#DC241F', 44], ['#0019A8', 26], ['#FFFFFF', 30]] },
  { a: 'Barbie', alt: ['barbie doll', 'barbie pink', 'mattel'], cat: 'Toy', clue: 'Launched by Mattel in 1959.',
    fact: 'Barbie Pink is Pantone 219C. The 2023 film used so much pink paint it reportedly caused a shortage.',
    c: [['#E0218A', 82], ['#FFFFFF', 18]] },
  { a: 'Starbucks', alt: ['starbuck'], cat: 'Coffee shop', clue: 'Named after the first mate in Moby-Dick.',
    fact: 'The siren logo started out brown in 1971 and turned green in 1987.',
    c: [['#006241', 72], ['#FFFFFF', 28]] },
  { a: 'Olympic rings', alt: ['olympics', 'olympic games', 'olympic', 'olympic flag', 'olympic symbol'], cat: 'Sport',
    clue: 'Pierre de Coubertin designed it in 1913.',
    fact: "Coubertin picked the colours because every nation's flag had at least one of them, counting the white background.",
    c: [['#FFFFFF', 30], ['#0081C8', 14], ['#FCB131', 14], ['#000000', 14], ['#00A651', 14], ['#EE334E', 14]] },
  { a: 'Irn-Bru', alt: ['irnbru', 'iron brew', 'iron bru', 'barrs irn bru'], cat: 'Drink',
    clue: 'Made in Scotland from girders, said the old ads.',
    fact: 'For decades it outsold Coca-Cola in Scotland.',
    c: [['#0059A9', 50], ['#F58025', 38], ['#FFFFFF', 12]] },
  { a: 'easyJet', alt: ['easy jet'], cat: 'Airline', clue: 'Its first flights left Luton in 1995.',
    fact: 'Founder Stelios Haji-Ioannou licenses the orange "easy" name to everything from hotels to gyms.',
    c: [['#FF6600', 80], ['#FFFFFF', 20]] },
  { a: 'Wimbledon', alt: ['wimbledon championships', 'the championships', 'all england club', 'all england lawn tennis club', 'wimbledon tennis'],
    cat: 'Sports event', clue: 'Played on grass in SW19 every summer.',
    fact: "Players must wear almost entirely white, so the club's own colours rarely make it onto court.",
    c: [['#006633', 46], ['#54287F', 34], ['#FFFFFF', 20]] },
];

export const PUZZLES: Puzzle[] = [...FIRST_PUZZLES, ...MORE_PUZZLES]
