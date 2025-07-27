import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { toolsRepository } from "../core/ToolRepository";
import { ToolsListResponse, ToolOutput } from "../types/tool.types";

interface PaginatedToolsRequest {
  limit?: number;
  offset?: number;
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
      const toolsOutput = result.tools.map(tool => {
        const toolData = tool.toJSON();
        return {
          id: toolData.id,
          name: toolData.name,
          description: toolData.description,
          inputSchema: toolData.inputSchema,
          implementationPath: toolData.implementationPath,
          annotations: toolData.annotations
            ? {
                readOnlyHint: toolData.annotations.readOnlyHint,
                destructiveHint: toolData.annotations.destructiveHint,
              }
            : undefined,
          createdAt: toolData.createdAt,
          updatedAt: toolData.updatedAt,
        } satisfies ToolOutput;
      });

      return {
        tools: toolsOutput,
        total: result.total,
        hasMore: result.hasMore,
      };
    } catch (error) {
      log.error("Erro ao listar ferramentas paginadas:", error);
      throw new Error("Erro ao listar ferramentas paginadas");
    }
  }
);
