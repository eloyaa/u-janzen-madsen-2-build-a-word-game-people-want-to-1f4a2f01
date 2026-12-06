// Blend Lab's screenshot staging: ?shot=start|play|blend|end drives the game
// into a fixed state, so the screenshots are real renders of the game's own
// code. The seed is fixed, so every staging is reproducible.
export function stageShot(lab, query) {
  const shot = query.get('shot');
  const seed = Number(query.get('seed') ?? 1);
  if (!shot) return false;
  lab.startGame(seed);
  if (shot === 'start') {
    // Back to the title screen after starting, so the seed is set.
    lab.screen = 'title';
    return true;
  }
  if (shot === 'play') {
    // Fill the first three letters of round one, leaving the rest open.
    const blend = lab.puzzle.blend;
    for (let i = 0; i < 3 && i < blend.length; i += 1) {
      const tile = [...lab.tilesA, ...lab.tilesB].find((t) => !t.used && t.letter === blend[i]);
      if (tile) lab.pickTile(tile.word, tile.index);
    }
    lab.timeLeft = 21.4;
    return true;
  }
  if (shot === 'blend') {
    // Solve round one outright, so the celebration screen shows.
    const blend = lab.puzzle.blend;
    for (let i = 0; i < blend.length; i += 1) {
      const tile = [...lab.tilesA, ...lab.tilesB].find((t) => !t.used && t.letter === blend[i]);
      if (tile) lab.pickTile(tile.word, tile.index);
    }
    return true;
  }
  if (shot === 'end') {
    // Play all eight rounds to the end: solve the first six, fail two.
    for (let r = 0; r < lab.rounds.length; r += 1) {
      const blend = lab.puzzle.blend;
      if (r === 2 || r === 5) {
        lab.failRound('three wrong taps');
      } else {
        for (let i = 0; i < blend.length; i += 1) {
          const tile = [...lab.tilesA, ...lab.tilesB].find((t) => !t.used && t.letter === blend[i]);
          if (tile) lab.pickTile(tile.word, tile.index);
        }
      }
      if (lab.screen === 'roundEnd') lab.advance();
    }
    return true;
  }
  return false;
}
