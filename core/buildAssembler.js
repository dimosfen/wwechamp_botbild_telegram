// Minimal stub: assemble a build object from DB data or defaults
async function assemble(character, options = {}) {
  // options may include preferred moves, coach etc.
  return {
    character: character || 'Unknown',
    moves: options.moves || ['Move1', 'Move2'],
    coach: options.coach || 'Default Coach',
    belt: options.belt || 'Default Belt'
  };
}

module.exports = { assemble };
