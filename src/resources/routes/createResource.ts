import { api } from "encore.dev/api";
import log from "encore.dev/log";

import { resourcesRepository } from "../core/ResourceRepository";
import { ResourceCreationAttributes } from "../types/resource.types";

interface CreateResourceRequest {
  uri: string;
  name: string;
  description?: string;
  mime_type: string;
  content_source_config?: string;
}

interface CreateResourceResponse {
  id: number;
  uri: string;
  name: string;
  description: string;
  mime_type: string;
  content_source_config: string;
  createdAt: string;
  updatedAt: string;
}

export const createResource = api(
  {
    expose: true,
    method: "POST",
    path: "/resource",
  },
  async (req: CreateResourceRequest): Promise<CreateResourceResponse> => {
    log.info(`Criando nova ferramenta: ${req.name}`);

    try {
      const resourceData: ResourceCreationAttributes = {
        uri: req.uri,
        name: req.name,
        description: req.description || "",
        mime_type: req.mime_type,
        content_source_config: req.content_source_config || "",
      };

      const resource = await resourcesRepository.createResource(resourceData);
      return {
        ...resource.toJSON(),
        createdAt: resource.createdAt.toISOString() || "",
        updatedAt: resource.createdAt.toISOString() || "",
      };
    } catch (error) {
      log.error("Erro ao criar recurso:", error);
      throw new Error("Erro ao criar recurso");
    }
  }
);
