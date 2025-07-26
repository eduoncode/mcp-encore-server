import { api } from "encore.dev/api";
import { toolsRepository } from "../core/ToolRepository";
import log from "encore.dev/log";

interface UpdateToolRequest {
  name?: string;
  description?: string;
  inputSchema?: {
    type: "object";
    properties: Record<string, any>;
    required?: string[];
  };
  implementationPath?: string;
  annotations?: Record<string, any>;
}

interface UpdateToolResponse {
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
 * Atualizar uma ferramenta
 */
export const updateTool = api(
  { expose: true, method: "PUT", path: "/tools/:id" },
  async ({
    id,
    ...updateData
  }: { id: number } & UpdateToolRequest): Promise<UpdateToolResponse> => {
    log.info(`Atualizando ferramenta: ${id}`);

    try {
      const tool = await toolsRepository.updateTool(id, updateData);
      if (!tool) {
        throw new Error("Ferramenta não encontrada");
      }
      return {
        ...tool.toJSON(),
        createdAt: tool.createdAt?.toISOString() || "",
        updatedAt: tool.updatedAt?.toISOString() || "",
      };
    } catch (error) {
      log.error(`Erro ao atualizar ferramenta ${id}:`, error);
      throw error;
    }
  }
);
