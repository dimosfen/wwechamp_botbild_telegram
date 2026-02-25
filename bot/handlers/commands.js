module.exports.setup = (bot) => {
  bot.start((ctx) => ctx.reply('Привет! Отправь фото персонажа или используй команды.'));
  bot.command('help', (ctx) => ctx.reply('/start - начать\n/help - помощь'));
};
