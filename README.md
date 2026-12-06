# Blend Lab

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/eloyaa/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/eloyaa/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Blend Lab** — two words walk in, one word walks out. A small, complete word game for the [make.fun "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The twist

Every answer is a **blend**: two everyday words fused into one new word. Read the clue, then tap the letter tiles — in order — to spell the blend. SPOON + FORK = SPORK. BREAKFAST + LUNCH = BRUNCH. 28 puzzles, 8 rounds a game, 30 seconds a round, 3 strikes and the round is lost.

## How to play

- Read the clue: it defines the new word.
- Click or tap the letter tiles, in order, to fill the blanks. A right letter fills a blank; a wrong tap costs a strike.
- Type letters on the keyboard, `H` for a hint (−25 points), `M` to mute.
- Score: 100 per blend + a time bonus, with a combo multiplier for solving rounds in a row.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

No build step, no network, no install — plain static files under `game/`.
