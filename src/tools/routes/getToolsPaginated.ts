import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { toolsRepository } from "../core/ToolRepository";

interface PaginatedToolsRequest {
  limit?: number;
  offset?: number;
}

interface ToolsListResponse {
  tools: any[];
  total: number;
  hasMore?: boolean;
}

/**
 * Listar ferramentas com paginação
 */
export const getToolsPaginated = api(
  { expose: true, method: "GET", path: "/tools/paginated" },
  async (req: PaginatedToolsRequest): Promise<ToolsListResponse> => {
    const { limit = 10, offset = 0 } = req;
    log.info(
      `Listando ferramentas paginadas: limit=${limit}, offset=${offset}`
    );

    try {
      const result = await toolsRepository.getToolsPaginated(limit, offset);
      return {
        tools: result.tools.map((tool) => tool.toJSON()),
        total: result.total,
        hasMore: result.hasMore,
      };
    } catch (error) {
      log.error("Erro ao listar ferramentas paginadas:", error);
      throw new Error("Erro ao listar ferramentas paginadas");
    }
  }
);
