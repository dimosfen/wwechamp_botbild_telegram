module.exports.sendSections = async (ctx, sections) => {
  // sections: { moves, coaches, belt }
  const parts = [];
  if (sections.moves) parts.push(`Moves:\n${sections.moves.join(', ')}`);
  if (sections.coaches) parts.push(`Coaches:\n${sections.coaches.join(', ')}`);
  if (sections.belt) parts.push(`Belt:\n${sections.belt}`);
  await ctx.reply(parts.join('\n\n') || 'Нет данных');
};
