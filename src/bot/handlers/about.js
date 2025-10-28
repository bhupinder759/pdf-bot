// ============================================
// File: src/bot/handlers/about.js
// Purpose: Handle /about command and inline actions
// ============================================

export default async function aboutHandler(ctx) {
  try {
    await ctx.replyWithMarkdown(
      "🤖 *PDF Bot v1.0*\n" +
      "Developed by Bhupinder Singh.\n\n" +
      "✨ *Features:*\n" +
      "- 📤 Upload existing PDFs\n" +
      "- 🧾 Generate custom PDFs with /generate\n" +
      "- ⚙️ Future: merge, split, and sign PDFs\n\n" +
      "Use /help to see all commands."
    );
  } catch (err) {
    console.error("❌ Error in aboutHandler:", err);
    await ctx.reply("⚠️ Couldn't show about info. Please try again.");
  }
}
