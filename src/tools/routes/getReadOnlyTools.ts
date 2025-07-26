import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { toolsRepository } from "../core/ToolRepository";

interface ToolsListResponse {
  tools: any[];
  total: number;
  hasMore?: boolean;
}

/**
 * Buscar ferramentas somente leitura
 */
export const getReadOnlyTools = api(
  { expose: true, method: "GET", path: "/tools/readonly" },
  async (): Promise<ToolsListResponse> => {
    log.info("Listando ferramentas somente leitura");

    try {
      const tools = await toolsRepository.getReadOnlyTools();
      return {
        tools: tools.map((tool) => tool.toJSON()),
        total: tools.length,
      };
    } catch (error) {
      log.error("Erro ao listar ferramentas somente leitura:", error);
      throw new Error("Erro ao listar ferramentas somente leitura");
    }
  }
);
