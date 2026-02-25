require('dotenv').config();

module.exports = {
  BOT_TOKEN: process.env.BOT_TOKEN,
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/wwe_bot',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  OPENAI_VISION_URL: process.env.OPENAI_VISION_URL
};
