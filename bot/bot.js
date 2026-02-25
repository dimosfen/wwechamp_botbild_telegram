const { Telegraf } = require('telegraf');
const mongoose = require('mongoose');
const config = require('../config/config');

const commands = require('./handlers/commands');
const photoHandler = require('./handlers/photoHandler');

async function main() {
  if (!config.BOT_TOKEN) {
    console.error('BOT_TOKEN is not set in env');
    process.exit(1);
  }

  await mongoose.connect(config.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

  const bot = new Telegraf(config.BOT_TOKEN);

  commands.setup(bot);

  bot.on('text', async (ctx) => {
    // simple echo for now
    await ctx.reply(ctx.message.text);
  });

  bot.on('photo', photoHandler.handle);

  await bot.launch();
  console.log('Bot started (polling)');

  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
}

main().catch(err => {
  console.error('Startup error', err);
  process.exit(1);
});
