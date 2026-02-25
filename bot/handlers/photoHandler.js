const recognition = require('../../core/recognition');

module.exports.handle = async (ctx) => {
  try {
    const photos = ctx.message.photo;
    if (!photos || photos.length === 0) return ctx.reply('Фото не найдено');

    const file = photos[photos.length - 1];
    const link = await ctx.telegram.getFileLink(file.file_id);

    await ctx.reply('Пытаюсь распознать изображение...');
    const info = await recognition.recognize(link.href || link.toString());

    const name = info?.name || info?.label || 'неизвестно';
    await ctx.reply(`Распознан: ${name}`);
  } catch (err) {
    console.error(err);
    await ctx.reply('Ошибка при распознавании изображения.');
  }
};
