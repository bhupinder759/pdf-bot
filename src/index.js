process.on("uncaughtException", (err) => {
  console.error("💥 Uncaught Exception:", err);
});
process.on("unhandledRejection", (err) => {
  console.error("💥 Unhandled Rejection:", err);
});

import dotenv from "dotenv";
dotenv.config();

import fs from "fs";
import express from "express";
import { Telegraf } from "telegraf";
import { createServer } from "./server.js";
import { logger } from "./utils/logger.js";
import setupBot from "./bot/bot.js"; 
import { config } from "../config/index.js";

// 🧩 Load environment variables first

console.log("🚀 Starting bot-pdf...");
console.log("BOT_TOKEN:", process.env.BOT_TOKEN ? "✅ Loaded" : "❌ Missing");
console.log("PORT:", process.env.PORT);

// 🧠 Validate BOT_TOKEN
if (!process.env.BOT_TOKEN) {
  console.error("❌ BOT_TOKEN is missing in .env file");
  process.exit(1);
}

// 🗂️ Ensure directories exist
const ensureDir = (path) => {
  if (!fs.existsSync(path)) {
    fs.mkdirSync(path, { recursive: true });
    logger.info(`📁 Created missing directory: ${path}`);
  }
};
ensureDir(process.env.UPLOAD_DIR || "./uploads");
ensureDir(process.env.TMP_DIR || "./tmp");

// 🤖 Initialize Telegram bot
const bot = new Telegraf(process.env.BOT_TOKEN);

// 🧠 Setup bot commands & logic
setupBot(bot);

// 🌐 Express server
const app = createServer();

app.get("/", (req, res) => res.send("Telegram PDF Bot is running ✅"));
app.get("/health", (req, res) =>
  res.json({ status: "ok", time: new Date().toISOString() })
);

// 🚀 Launch bot and server
(async () => {
  try {
    console.log("🧠 Launching Telegram bot (polling mode)...");
    await bot.launch({
      dropPendingUpdates: true,
      polling: {
        timeout: 10,
        limit: 50,
        allowedUpdates: ["message", "callback_query"],
      },
    });

    console.log("🤖 Telegram Bot started successfully");

    const port = process.env.PORT || 3000;
    app.listen(port, "0.0.0.0", () => { // ✅ Accepts external/local connections
      logger.info(`🌐 Express server listening on http://localhost:${port}`);
      console.log(`🌐 Express server listening on http://localhost:${port}`);
    });
  } catch (error) {
    logger.error("🚨 Failed to launch the bot", error);
    console.error("🚨 Failed to launch the bot", error);
    process.exit(1);
  }
})();

// 🧹 Graceful shutdown
process.once("SIGINT", () => {
  logger.info("🛑 SIGINT received, stopping bot...");
  bot.stop("SIGINT");
  process.exit(0);
});
process.once("SIGTERM", () => {
  logger.info("🛑 SIGTERM received, stopping bot...");
  bot.stop("SIGTERM");
  process.exit(0);
});
