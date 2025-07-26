import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { toolsRepository } from "../core/ToolRepository";

interface SearchToolsRequest {
  searchTerm: string;
}

interface ToolsListResponse {
  tools: any[];
  total: number;
  hasMore?: boolean;
}

/**
 * Buscar ferramentas por descrição
 */
export const searchToolsByDescription = api(
  { expose: true, method: "POST", path: "/tools/search" },
  async (req: SearchToolsRequest): Promise<ToolsListResponse> => {
    log.info(`Buscando ferramentas por descrição: ${req.searchTerm}`);

    try {
      const tools = await toolsRepository.searchToolsByDescription(
        req.searchTerm
      );
      return {
        tools: tools.map((tool) => tool.toJSON()),
        total: tools.length,
      };
    } catch (error) {
      log.error("Erro ao buscar ferramentas por descrição:", error);
      throw new Error("Erro ao buscar ferramentas por descrição");
    }
  }
);
