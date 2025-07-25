import { Database } from "./core/Database";
import log from "encore.dev/log";
import { api } from "encore.dev/api";

export const databaseService = new Database();

databaseService
  .isConnected()
  .then((connected) => {
    if (connected) {
      log.info("Database connection verified successfully");
    } else {
      log.warn("Database connection could not be established");
    }
  })
  .catch((error) => {
    log.error("Failed to verify database connection:", error);
  });
