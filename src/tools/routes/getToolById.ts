import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { toolsRepository } from "../core/ToolRepository";
import { ToolResponse } from "../types/tool.types";
import { transformToolToOutput } from "../../shared/utils/response.utils";

/**
 * Buscar ferramenta por ID
 */
export const getToolById = api(
  { expose: true, method: "GET", path: "/tools/:id" },
  async ({ id }: { id: number }): Promise<ToolResponse> => {
    log.info(`Buscando ferramenta por ID: ${id}`);

    try {
      const tool = await toolsRepository.getToolById(id);
      if (!tool) {
        throw new Error("Ferramenta não encontrada");
      }

      const toolData = tool.toJSON();
      return {
        tool: transformToolToOutput(toolData),
      };
    } catch (error) {
      log.error("Erro ao buscar ferramenta:", error);
      throw new Error("Erro ao buscar ferramenta");
    }
  }
);
