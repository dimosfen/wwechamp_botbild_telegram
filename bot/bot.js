const { Telegraf } = require('telegraf');
const mongoose = require('mongoose');
const config = require('../config/config');

const commands = require('./handlers/commands');
const photoHandler = require('./handlers/photoHandler');

async function startBot(options = {}) {
  if (!config.BOT_TOKEN) {
    console.error('BOT_TOKEN is not set in env');
    throw new Error('BOT_TOKEN missing');
  }

  await mongoose.connect(config.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

  const bot = new Telegraf(config.BOT_TOKEN);

  commands.setup(bot);

  bot.on('text', async (ctx) => {
    // simple echo for now
    await ctx.reply(ctx.message.text);
  });

  bot.on('photo', photoHandler.handle);

  if (options.webhook && options.webhookPath && options.port) {
    // webhook mode: start express server externally and set webhook via Telegram API
    await bot.launch({ webhook: { domain: options.webhookDomain, hookPath: options.webhookPath, port: options.port } });
    console.log('Bot started (webhook)');
  } else {
    await bot.launch();
    console.log('Bot started (polling)');
  }

  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));

  return bot;
}

// preserve CLI behaviour
if (require.main === module) {
  startBot().catch(err => {
    console.error('Startup error', err);
    process.exit(1);
  });
}

module.exports = { startBot };
