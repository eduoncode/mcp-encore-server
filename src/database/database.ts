import { Database } from "./core/DatabaseClass";
import log from "encore.dev/log";
import { api } from "encore.dev/api";

export const databaseService = new Database();

export const getStatus = api(
  { expose: true, method: "GET", path: "/database/status" },
  async (): Promise<{ status: string; connected: boolean }> => {
    const connected = await databaseService.isConnected();
    return {
      status: "ok",
      connected,
    };
  }
);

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
