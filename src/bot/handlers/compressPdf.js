// src/bot/handlers/compressPdf.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { spawn } from "child_process";
import { logger } from "../../utils/logger.js"; // optional, for server logs

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MAX_INPUT_MB = parseInt(process.env.MAX_UPLOAD_MB || "25", 10); // safety
const GHOSTSCRIPT_TIMEOUT_MS = 120_000; // 2 minutes, adjust if needed

/**
 * Run Ghostscript to compress PDF.
 * Returns a Promise that resolves when process exits.
 */
function runGhostscript(inputPath, outputPath, preset = "/ebook") {
  return new Promise((resolve, reject) => {
    // Ghostscript arguments for PDF compression
    const args = [
      "-sDEVICE=pdfwrite",
      "-dCompatibilityLevel=1.4",
      `-dPDFSETTINGS=${preset}`, // /screen, /ebook, /printer, /prepress
      "-dNOPAUSE",
      "-dQUIET",
      "-dBATCH",
      "-sOutputFile=" + outputPath,
      inputPath,
    ];

    const gs = spawn("gs", args, { stdio: "ignore" }); // ignore stdout/stderr to avoid big memory

    let killed = false;
    const timeout = setTimeout(() => {
      killed = true;
      gs.kill("SIGKILL");
      reject(new Error("Ghostscript timeout"));
    }, GHOSTSCRIPT_TIMEOUT_MS);

    gs.on("error", (err) => {
      clearTimeout(timeout);
      if (!killed) reject(err);
    });

    gs.on("close", (code, signal) => {
      clearTimeout(timeout);
      if (killed) return; // already rejected
      if (code === 0) return resolve();
      return reject(new Error(`Ghostscript exited with code ${code} signal ${signal}`));
    });
  });
}

/**
 * Handler: compress uploaded PDF using Ghostscript
 */
export default async function compressPdfHandler(ctx) {
  try {
    const pdfPath = ctx.session?.pdfPath;
    const fileName = ctx.session?.pdfFileName || (pdfPath ? path.basename(pdfPath) : "file.pdf");

    if (!pdfPath || !fs.existsSync(pdfPath)) {
      return ctx.reply("❌ I couldn't find an uploaded PDF. Please upload a PDF first.");
    }

    // Basic validations
    const stat = fs.statSync(pdfPath);
    const inputSizeMB = Math.round((stat.size / (1024 * 1024)) * 100) / 100;
    if (inputSizeMB > MAX_INPUT_MB) {
      return ctx.reply(
        `⚠️ File is too large (${inputSizeMB} MB). Max allowed is ${MAX_INPUT_MB} MB.`
      );
    }

    await ctx.reply(`💧 Compressing *${fileName}* (${inputSizeMB} MB). This may take a few seconds...`, { parse_mode: "Markdown" });

    // Prepare output path in same uploads folder
    const uploadDir = path.dirname(pdfPath);
    const base = path.basename(pdfPath, path.extname(pdfPath));
    const compressedPath = path.join(uploadDir, `${base}_compressed.pdf`);

    // If file exists from previous run, remove it
    if (fs.existsSync(compressedPath)) {
      try { fs.unlinkSync(compressedPath); } catch (e) { /* ignore */ }
    }

    // Choose preset: /screen (lowest quality, smallest), /ebook, /printer, /prepress (highest quality)
    const preset = "/ebook";

    // Run Ghostscript
    await runGhostscript(pdfPath, compressedPath, preset);

    // Verify output
    if (!fs.existsSync(compressedPath)) {
      throw new Error("Compression produced no output file");
    }

    const outStat = fs.statSync(compressedPath);
    const outputSizeMB = Math.round((outStat.size / (1024 * 1024)) * 100) / 100;

    await ctx.replyWithDocument({ source: compressedPath }, { caption: `✅ Done — ${inputSizeMB} MB → ${outputSizeMB} MB` });

    // Optionally: if compressed is larger, inform user or send original
    if (outStat.size >= stat.size) {
      await ctx.reply("ℹ️ Note: the compressed file was not smaller than the original. This can happen depending on PDF content (already optimized or scanned images).");
    }

    // (Optional) keep both files or delete original/compressed depending on policy
    // Example: keep both for now, but you can delete the original to save disk.

    // Good practice: schedule cleanup elsewhere (cleanup job)
  } catch (err) {
    logger?.error?.("compressPdfHandler error:", err);
    console.error("compressPdfHandler error:", err);
    await ctx.reply("❌ Compression failed. Please try again later.");
  }
}
