// ============================================
// File: src/bot/bot.js
// Purpose: Setup all bot commands, middlewares, and handlers
// ============================================

// export default function setupBot(bot) {
//   bot.start((ctx) => ctx.reply("👋 Bot is running locally and ready!"));
//   bot.on("text", (ctx) => ctx.reply(`You said: ${ctx.message.text}`));
// }


import { Scenes, session } from "telegraf";
import startHandler from "./handlers/start.js";
import uploadPdfHandler from "./handlers/uploadPdf.js";
import generatePdfHandler from "./handlers/generatePdf.js";
import helpHandler from "./handlers/help.js";
import aboutHandler from "./handlers/about.js";
import compressPdfHandler from "./handlers/compressPdf.js"; 

// ✅ Export default so index.js can import directly
export default function setupBot(bot) {
  // 1️⃣ Enable session (store user data in memory)
  bot.use(session());

  // 2️⃣ Basic command handlers
  bot.start(startHandler);
  bot.command("help", helpHandler);
  bot.command("about", aboutHandler);
  bot.command("generate", generatePdfHandler);

  // 3️⃣ Handle PDF uploads
  bot.on("document", uploadPdfHandler);

  bot.action("pdf_compress", async (ctx) => {
    try {
      await ctx.answerCbQuery(); // acknowledge button press
      // call handler (it uses ctx.session to find the file)
      await compressPdfHandler(ctx);
    } catch (err) {
      console.error("Error handling pdf_compress action:", err);
      await ctx.reply("⚠️ Failed to process compression action.");
    }
  });

  bot.action("help_upload", async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.reply("📤 To upload, just send a PDF file directly here. I'll process it.");
  });

  bot.action("help_generate", async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.reply("📄 Use the /generate command to create a new PDF based on your text.");
  });

  bot.action("help_about", async (ctx) => {
    await ctx.answerCbQuery();
    await aboutHandler(ctx);
  });

  // 4️⃣ Handle other text messages
  bot.on("text", async (ctx) => {
    await ctx.reply("📄 Please send a PDF file or use /generate after uploading.");
  });

  // 5️⃣ Global error handler
  bot.catch((err, ctx) => {
    console.error("🚨 Bot error:", err);
    ctx.reply("⚠️ Something went wrong. Please try again later.");
  });
}
