module.exports.send = async (ctx, build) => {
  // build: { character, moves, coach, belt }
  const lines = [];
  if (build.character) lines.push(`Персонаж: ${build.character}`);
  if (build.coach) lines.push(`Тренер: ${build.coach}`);
  if (build.belt) lines.push(`Пояс: ${build.belt}`);
  if (build.moves && build.moves.length) lines.push(`Moves:\n${build.moves.join(', ')}`);

  await ctx.reply(lines.join('\n\n') || 'Пустой билд');
};
