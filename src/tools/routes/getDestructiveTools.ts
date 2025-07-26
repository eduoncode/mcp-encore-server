import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { toolsRepository } from "../core/ToolRepository";

interface ToolsListResponse {
  tools: any[];
  total: number;
  hasMore?: boolean;
}

/**
 * Buscar ferramentas destrutivas
 */
export const getDestructiveTools = api(
  { expose: true, method: "GET", path: "/tools/destructive" },
  async (): Promise<ToolsListResponse> => {
    log.info("Listando ferramentas destrutivas");

    try {
      const tools = await toolsRepository.getDestructiveTools();
      return {
        tools: tools.map((tool) => tool.toJSON()),
        total: tools.length,
      };
    } catch (error) {
      log.error("Erro ao listar ferramentas destrutivas:", error);
      throw new Error("Erro ao listar ferramentas destrutivas");
    }
  }
);
