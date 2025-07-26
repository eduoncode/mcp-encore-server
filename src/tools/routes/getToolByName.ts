import { api } from "encore.dev/api";
import { toolsRepository } from "../core/ToolRepository";
import log from "encore.dev/log";

interface GetToolByNameResponse {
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
 * Buscar ferramenta por nome
 */
export const getToolByName = api(
  { expose: true, method: "GET", path: "/tools/name/:name" },
  async ({ name }: { name: string }): Promise<GetToolByNameResponse> => {
    log.info(`Buscando ferramenta por nome: ${name}`);

    try {
      const tool = await toolsRepository.getToolByName(name);
      if (!tool) {
        throw new Error("Ferramenta não encontrada");
      }
      return {
        ...tool.toJSON(),
        createdAt: tool.createdAt?.toISOString() || "",
        updatedAt: tool.updatedAt?.toISOString() || "",
      };
    } catch (error) {
      log.error(`Erro ao buscar ferramenta ${name}:`, error);
      throw error;
    }
  }
);
