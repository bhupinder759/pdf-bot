// ============================================
// File: src/bot/handlers/help.js
// Purpose: Handle /help command with inline buttons
// ============================================

import { Markup } from "telegraf";

export default async function helpHandler(ctx) {
  try {
    await ctx.reply(
      "🧾 *Welcome to PDF Bot!* Here’s how you can use me:",
      {
        parse_mode: "Markdown",
        ...Markup.inlineKeyboard([
          [
            Markup.button.callback("📤 Upload PDF", "help_upload"),
            Markup.button.callback("📄 Generate PDF", "help_generate"),
          ],
          [Markup.button.callback("ℹ️ About Bot", "help_about")],
        ]),
      }
    );
  } catch (err) {
    console.error("❌ Error in helpHandler:", err);
    await ctx.reply("⚠️ Something went wrong while showing help.");
  }
}
