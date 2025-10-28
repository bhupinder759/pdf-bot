// src/utils/logger.js
import fs from "fs";
import winston from "winston";

// 📁 Ensure logs directory exists
const logDir = "logs";
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
  console.log("📁 Created logs directory");
}

// 🎨 Define log format
const logFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.printf(
    ({ timestamp, level, message, stack }) =>
      `${timestamp} [${level}]: ${stack || message}`
  )
);

// 🪵 Create the logger
export const logger = winston.createLogger({
  level: "debug", // Levels: error, warn, info, http, verbose, debug, silly
  format: logFormat,
  transports: [
    // ✅ Console log
    new winston.transports.Console(),

    // 💾 Save errors to file
    new winston.transports.File({
      filename: `${logDir}/error.log`,
      level: "error",
    }),

    // 💾 Save all logs to file
    new winston.transports.File({
      filename: `${logDir}/combined.log`,
    }),
  ],
});
