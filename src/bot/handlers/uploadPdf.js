// src/bot/handlers/uploadPdf.js
import fs from "fs";
import path from "path";
import axios from "axios";
import { fileURLToPath } from "url";
import { Markup } from "telegraf";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default async function uploadPdfHandler(ctx) {
  try {
    const document = ctx.message.document;

    if (!document) {
      return ctx.reply("⚠️ Please send a PDF file.");
    }

    if (!document.mime_type || !document.mime_type.includes("pdf")) {
      return ctx.reply("❌ Only PDF files are supported!");
    }

    const fileId = document.file_id;
    const fileMeta = await ctx.telegram.getFile(fileId);

    // Ensure upload dir exists
    const uploadDir = path.join(__dirname, "../../../uploads");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

    const fileUrl = `https://api.telegram.org/file/bot${process.env.BOT_TOKEN}/${fileMeta.file_path}`;
    const savedFilePath = path.join(uploadDir, `${Date.now()}_${document.file_name}`);

    // Save session early so callbacks can find file path even after handler ends
    ctx.session = ctx.session || {};
    ctx.session.pdfPath = savedFilePath;
    ctx.session.pdfFileName = document.file_name;

    await ctx.reply("📥 Downloading your PDF... please wait.");

    const response = await axios({
      url: fileUrl,
      method: "GET",
      responseType: "stream",
    });

    const writer = fs.createWriteStream(savedFilePath);
    response.data.pipe(writer);

    writer.on("finish", async () => {
      // Send action menu with inline buttons
      await ctx.reply(
        `✅ PDF uploaded: *${document.file_name}*\nChoose an action below:`,
        {
          parse_mode: "Markdown",
          ...Markup.inlineKeyboard([
            [
              Markup.button.callback("💧 Compress PDF", "pdf_compress"),
              Markup.button.callback("🪶 Extract Text", "pdf_extract"),
            ],
            [Markup.button.callback("🔀 Merge PDFs", "pdf_merge")],
          ]),
        }
      );
    });

    writer.on("error", async (err) => {
      console.error("File write error:", err);
      await ctx.reply("❌ Error saving the PDF file.");
      // clear session path on error
      if (ctx.session) {
        delete ctx.session.pdfPath;
        delete ctx.session.pdfFileName;
      }
    });
  } catch (err) {
    console.error("🚨 uploadPdfHandler error:", err);
    await ctx.reply("⚠️ Failed to upload the file. Please try again later.");
  }
}
