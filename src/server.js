// src/server.js
import express from "express";
import cors from "cors";
import morgan from "morgan";
import { logger } from "./utils/logger.js";

export const createServer = () => {
  const app = express();

  // Middlewares
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 🪵 HTTP request logging
  app.use(
    morgan("dev", {
      stream: {
        write: (message) => logger.http(message.trim()),
      },
    })
  );

  // 🩺 Default route
  app.get("/", (req, res) => {
    res.send("Telegram PDF Bot server is running ✅");
  });

  // ❌ Error handling middleware
  app.use((err, req, res, next) => {
    logger.error("❌ Server Error:", err);
    res.status(err.status || 500).json({
      success: false,
      message: err.message || "Internal Server Error",
    });
  });

  return app;
};
