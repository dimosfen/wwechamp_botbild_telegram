const mongoose = require('mongoose');

const CharacterSchema = new mongoose.Schema({
  name: { type: String, required: true },
  tags: [String],
  image: String
});

const BuildSchema = new mongoose.Schema({
  character: { type: mongoose.Schema.Types.ObjectId, ref: 'Character' },
  moves: [String],
  coach: String,
  belt: String,
  createdAt: { type: Date, default: Date.now }
});

const Character = mongoose.model('Character', CharacterSchema);
const Build = mongoose.model('Build', BuildSchema);

module.exports = { Character, Build };
