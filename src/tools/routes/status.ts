import { api } from "encore.dev/api";
import log from "encore.dev/log";

interface ToolsStatusResponse {
  status: string;
  service: string;
  timestamp: string;
  modelsInitialized: boolean;
}

/**
 * Status do serviço Tools
 */
export const getStatus = api(
  { expose: true, method: "GET", path: "/tools/status" },
  async (): Promise<ToolsStatusResponse> => {
    log.info("Requisição recebida no serviço Tools");

    try {
      return {
        status: "online",
        service: "Tools Service",
        timestamp: new Date().toISOString(),
        modelsInitialized: true,
      };
    } catch (error) {
      log.error("Erro ao obter status do Tools:", error);
      throw new Error("Erro ao obter status do Tools");
    }
  }
);
