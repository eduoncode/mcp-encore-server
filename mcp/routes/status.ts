import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { mcpServer } from "../mcp";
import { IResponse } from "../interfaces/status.response.interface";

export const getStatus = api(
  {
    expose: true,
    method: "GET",
    path: "/mcp/status",
  },
  async (): Promise<IResponse> => {
    log.info("Requisição recebida no serviço MCP");

    try {
      const status = mcpServer.isConnected();
      log.debug("Status do MCP:", status);
      return {
        status: status ? "online" : "offline",
        service: "MCP Server",
        timestamp: new Date(),
      };
    } catch (error) {
      log.error("Erro ao obter status do MCP:", error);
      throw new Error("Erro ao obter status do MCP");
    }
  }
);
