// Blend Lab's puzzle book: every round blends two everyday words into one new
// word. Each puzzle names its two source words, the blend they make, and a clue
// that defines the blend. A blend is always spellable from the letters of its
// two source words, each letter tile used at most once.
export const PUZZLES = [
  { a: 'SPOON', b: 'FORK', blend: 'SPORK', clue: 'a utensil that is half spoon, half fork' },
  { a: 'BREAKFAST', b: 'LUNCH', blend: 'BRUNCH', clue: 'a late-morning meal, part breakfast, part lunch' },
  { a: 'SMOKE', b: 'FOG', blend: 'SMOG', clue: 'hazy air hanging over a city' },
  { a: 'MOTOR', b: 'HOTEL', blend: 'MOTEL', clue: 'a roadside hotel for motorists' },
  { a: 'GLAMOROUS', b: 'CAMPING', blend: 'GLAMPING', clue: 'camping, but with a comfy bed' },
  { a: 'IPOD', b: 'BROADCAST', blend: 'PODCAST', clue: 'a radio show you download and play' },
  { a: 'WEB', b: 'SEMINAR', blend: 'WEBINAR', clue: 'a seminar held on the web' },
  { a: 'HUNGRY', b: 'ANGRY', blend: 'HANGRY', clue: 'so hungry that you turn grumpy' },
  { a: 'FRIEND', b: 'ENEMY', blend: 'FRENEMY', clue: 'a friend who acts like a rival' },
  { a: 'CHILL', b: 'RELAX', blend: 'CHILLAX', clue: 'to relax completely' },
  { a: 'MOCK', b: 'COCKTAIL', blend: 'MOCKTAIL', clue: 'a cocktail with no alcohol' },
  { a: 'INFORMATION', b: 'COMMERCIAL', blend: 'INFOMERCIAL', clue: 'an ad that teaches like a show' },
  { a: 'EDUCATION', b: 'ENTERTAINMENT', blend: 'EDUTAINMENT', clue: 'learning disguised as fun' },
  { a: 'BROTHER', b: 'ROMANCE', blend: 'BROMANCE', clue: 'a close friendship between guys' },
  { a: 'WORK', b: 'ALCOHOLIC', blend: 'WORKAHOLIC', clue: 'someone hooked on their job' },
  { a: 'CYBER', b: 'SPACE', blend: 'CYBERSPACE', clue: 'the world inside the internet' },
  { a: 'GIANT', b: 'ENORMOUS', blend: 'GINORMOUS', clue: 'giant and enormous at once' },
  { a: 'EMOTION', b: 'ICON', blend: 'EMOTICON', clue: 'a little face made of symbols' },
  { a: 'NET', b: 'CITIZEN', blend: 'NETIZEN', clue: 'a citizen of the internet' },
  { a: 'STAY', b: 'VACATION', blend: 'STAYCATION', clue: 'a holiday spent at home' },
  { a: 'MALICIOUS', b: 'SOFTWARE', blend: 'MALWARE', clue: 'software that harms your computer' },
  { a: 'CAMERA', b: 'RECORDER', blend: 'CAMCORDER', clue: 'a camera that records video' },
  { a: 'DOCUMENTARY', b: 'DRAMA', blend: 'DOCUDRAMA', clue: 'a drama based on real events' },
  { a: 'SHOP', b: 'ALCOHOLIC', blend: 'SHOPAHOLIC', clue: 'someone who cannot stop shopping' },
  { a: 'VIDEO', b: 'BLOG', blend: 'VLOG', clue: 'a video diary posted online' },
  { a: 'WEB', b: 'LOG', blend: 'BLOG', clue: 'a journal you keep online' },
  { a: 'FANTASTIC', b: 'FABULOUS', blend: 'FANTABULOUS', clue: 'fantastic and fabulous at once' },
  { a: 'FRANKENSTEIN', b: 'FOOD', blend: 'FRANKENFOOD', clue: 'food cooked up in a lab' },
];

// True when every letter of a blend occurs at least as often in the two source
// words together as in the blend itself.
export function blendIsSpellable(puzzle) {
  const have = {};
  for (const letter of puzzle.a + puzzle.b) have[letter] = (have[letter] ?? 0) + 1;
  for (const letter of puzzle.blend) {
    have[letter] = (have[letter] ?? 0) - 1;
    if (have[letter] < 0) return false;
  }
  return true;
}
