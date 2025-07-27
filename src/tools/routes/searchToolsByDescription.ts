import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { toolsRepository } from "../core/ToolRepository";
import { ToolsListResponse, ToolOutput } from "../types/tool.types";

interface SearchToolsRequest {
  searchTerm: string;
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
      const toolsOutput = tools.map(tool => {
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
        total: toolsOutput.length,
      };
    } catch (error) {
      log.error("Erro ao buscar ferramentas por descrição:", error);
      throw new Error("Erro ao buscar ferramentas por descrição");
    }
  }
);
