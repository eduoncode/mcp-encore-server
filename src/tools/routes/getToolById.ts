import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { toolsRepository } from "../core/ToolRepository";

interface GetToolByIdResponse {
  id: number;
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, any>;
    required?: string[];
  };
  implementationPath: string;
  annotations?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

/**
 * Buscar ferramenta por ID
 */
export const getToolById = api(
  { expose: true, method: "GET", path: "/tools/:id" },
  async ({ id }: { id: number }): Promise<GetToolByIdResponse> => {
    log.info(`Buscando ferramenta por ID: ${id}`);

    try {
      const tool = await toolsRepository.getToolById(id);
      if (!tool) {
        throw new Error("Ferramenta não encontrada");
      }
      return {
        ...tool.toJSON(),
        createdAt: tool.createdAt?.toISOString() || "",
        updatedAt: tool.updatedAt?.toISOString() || "",
      };
    } catch (error) {
      log.error(`Erro ao buscar ferramenta ${id}:`, error);
      throw error;
    }
  }
);
