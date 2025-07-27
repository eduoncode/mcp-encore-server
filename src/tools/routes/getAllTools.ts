import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { toolsRepository } from "../core/ToolRepository";
import { ToolsListResponse, ToolOutput } from "../types/tool.types";

/**
 * Listar todas as ferramentas
 */
export const getAllTools = api(
  { expose: true, method: "GET", path: "/tools" },
  async (): Promise<ToolsListResponse> => {
    log.info("Listando todas as ferramentas");

    try {
      const tools = await toolsRepository.getAllTools();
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
      log.error("Erro ao listar ferramentas:", error);
      throw new Error("Erro ao listar ferramentas");
    }
  }
);
