// src/config/index.js
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  botToken: process.env.BOT_TOKEN || "",
  env: process.env.NODE_ENV || "development",
  baseUrl: process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`,
};
