const { Character, Build } = require('./models');

async function findCharacterByName(name) {
  return Character.findOne({ name }).exec();
}

async function saveBuild(build) {
  const doc = new Build(build);
  return doc.save();
}

module.exports = { findCharacterByName, saveBuild };
