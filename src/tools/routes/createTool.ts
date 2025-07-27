import { api } from "encore.dev/api";

import { toolsRepository } from "../core/ToolRepository";
import log from "encore.dev/log";
import { ToolCreationAttributes } from "../types/tool.types";

interface CreateToolRequest {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, any>;
    required?: string[];
  };
  implementationPath: string;
  annotations?: Record<string, any>;
}

interface CreateToolResponse {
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

export const createTool = api(
  { expose: true, method: "POST", path: "/tools" },
  async (req: CreateToolRequest): Promise<CreateToolResponse> => {
    log.info(`Criando nova ferramenta: ${req.name}`);

    try {
      const toolData: ToolCreationAttributes = {
        name: req.name,
        description: req.description,
        inputSchema: req.inputSchema,
        implementationPath: req.implementationPath,
        annotations: req.annotations || {},
      };

      const tool = await toolsRepository.createTool(toolData);
      return {
        ...tool.toJSON(),
        createdAt: tool.createdAt?.toISOString() || "",
        updatedAt: tool.updatedAt?.toISOString() || "",
      };
    } catch (error) {
      log.error("Erro ao criar ferramenta:", error);
      throw new Error("Erro ao criar ferramenta");
    }
  }
);
