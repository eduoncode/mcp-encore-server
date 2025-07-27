import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { toolsRepository } from "../core/ToolRepository";
import { ToolsListResponse } from "../types/tool.types";
import { transformToolToOutput } from "../../shared/utils/response.utils";

/**
 * Buscar ferramentas somente leitura
 */
export const getReadOnlyTools = api(
  { expose: true, method: "GET", path: "/tools/readonly" },
  async (): Promise<ToolsListResponse> => {
    log.info("Listando ferramentas somente leitura");

    try {
      const tools = await toolsRepository.getReadOnlyTools();
      const toolsOutput = tools.map(tool =>
        transformToolToOutput(tool.toJSON())
      );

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
