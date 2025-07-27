import { api } from "encore.dev/api";
import log from "encore.dev/log";

import { resourcesRepository } from "../core/ResourceRepository";
import {
  ResourceCreationAttributes,
  ResourceResponse,
} from "../types/resource.types";

interface CreateResourceRequest {
  uri: string;
  name: string;
  description?: string;
  mime_type: string;
  content_source_config?: string;
}

export const createResource = api(
  {
    expose: true,
    method: "POST",
    path: "/resource",
  },
  async (req: CreateResourceRequest): Promise<ResourceResponse> => {
    log.info(`Criando novo recurso: ${req.name}`);

    try {
      const resourceData: ResourceCreationAttributes = {
        uri: req.uri,
        name: req.name,
        description: req.description || "",
        mime_type: req.mime_type,
        content_source_config: req.content_source_config || "",
      };

      const resource = await resourcesRepository.createResource(resourceData);
      const resourceOutput = resource.toJSON();

      return {
        resource: {
          id: resourceOutput.id,
          uri: resourceOutput.uri,
          name: resourceOutput.name,
          description: resourceOutput.description,
          mime_type: resourceOutput.mime_type,
          content_source_config: resourceOutput.content_source_config,
          createdAt: resourceOutput.createdAt,
          updatedAt: resourceOutput.updatedAt,
        },
      };
    } catch (error) {
      log.error("Erro ao criar recurso:", error);
      throw new Error("Erro ao criar recurso");
    }
  }
);
