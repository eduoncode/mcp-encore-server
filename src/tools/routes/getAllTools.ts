import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { toolsRepository } from "../core/ToolRepository";
import { ToolsListResponse } from "../types/tool.types";
import { transformToolToOutput } from "../../shared/utils/response.utils";

/**
 * Listar todas as ferramentas
 */
export const getAllTools = api(
  { expose: true, method: "GET", path: "/tools" },
  async (): Promise<ToolsListResponse> => {
    log.info("Listando todas as ferramentas");

    try {
      const tools = await toolsRepository.getAllTools();
      const toolsOutput = tools.map(tool =>
        transformToolToOutput(tool.toJSON())
      );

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
