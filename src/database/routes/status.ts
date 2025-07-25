import { api } from "encore.dev/api";
import { databaseService } from "../database";

export const getStatus = api(
  { expose: true, method: "GET", path: "/database/status" },
  async (): Promise<{
    status: string;
    connected: boolean;
    timestamp: string;
  }> => {
    const connected = await databaseService.isConnected();
    return {
      status: "ok",
      connected,
      timestamp: new Date().toISOString(),
    };
  }
);
