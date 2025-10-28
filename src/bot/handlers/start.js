export default async function startHandler(ctx) {
  await ctx.reply(`👋 Hello ${ctx.from.first_name || "there"}!
Send me a PDF file to start editing.`);
}
