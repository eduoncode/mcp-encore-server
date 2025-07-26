import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { toolsRepository } from "../core/ToolRepository";

interface ToolsListResponse {
  tools: any[];
  total: number;
  hasMore?: boolean;
}

/**
 * Listar todas as ferramentas
 */
export const getAllTools = api(
  { expose: true, method: "GET", path: "/tools" },
  async (): Promise<ToolsListResponse> => {
    log.info("Listando todas as ferramentas");

    try {
      const tools = await toolsRepository.getAllTools();
      return {
        tools: tools.map((tool) => tool.toJSON()),
        total: tools.length,
      };
    } catch (error) {
      log.error("Erro ao listar ferramentas:", error);
      throw new Error("Erro ao listar ferramentas");
    }
  }
);
