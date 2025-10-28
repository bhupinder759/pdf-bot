// ============================================
// File: src/bot/handlers/generatePdf.js
// Purpose: Handle the /generate command
// ============================================

import fs from "fs";
import path from "path";

export default async function generatePdfHandler(ctx) {
  try {
    const pdfPath = ctx.session?.pdfPath;

    if (!pdfPath || !fs.existsSync(pdfPath)) {
      return ctx.reply("📄 Please send a PDF file first before using /generate.");
    }

    const generatedPath = pdfPath.replace(".pdf", `_edited.pdf`);

    // 🔹 DEMO: Copy original file to show processing
    fs.copyFileSync(pdfPath, generatedPath);

    await ctx.reply("⚙️ Generating your PDF... please wait.");
    await ctx.replyWithDocument({ source: generatedPath });

    await ctx.reply("✅ Done! Here’s your generated PDF file.");
  } catch (err) {
    console.error("🚨 generatePdfHandler error:", err);
    ctx.reply("❌ Failed to generate PDF. Try again later.");
  }
}
