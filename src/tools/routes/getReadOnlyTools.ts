import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { toolsRepository } from "../core/ToolRepository";
import { ToolsListResponse, ToolOutput } from "../types/tool.types";

/**
 * Buscar ferramentas somente leitura
 */
export const getReadOnlyTools = api(
  { expose: true, method: "GET", path: "/tools/readonly" },
  async (): Promise<ToolsListResponse> => {
    log.info("Listando ferramentas somente leitura");

    try {
      const tools = await toolsRepository.getReadOnlyTools();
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
      log.error("Erro ao listar ferramentas somente leitura:", error);
      throw new Error("Erro ao listar ferramentas somente leitura");
    }
  }
);
