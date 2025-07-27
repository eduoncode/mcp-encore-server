import { api } from "encore.dev/api";
import { ResourceResponse } from "../types/resource.types";
import log from "encore.dev/log";
import { resourcesRepository } from "../core/ResourceRepository";

interface UpdateResourceRequest {
  uri?: string;
  name?: string;
  description?: string;
  mime_type?: string;
  content_source_config?: string;
}

export const updateResource = api(
  {
    expose: true,
    method: "PATCH",
    path: "/resource/:id",
  },
  async ({
    id,
    ...updateData
  }: { id: number } & UpdateResourceRequest): Promise<ResourceResponse> => {
    log.info(`Atualizando recurso: ${id}`);

    try {
      const resource = await resourcesRepository.updateResource(id, updateData);
      if (!resource) {
        throw new Error("Recurso não encontrado");
      }
      return {
        resource: {
          ...resource.toJSON(),
        },
      };
    } catch (error) {
      log.error(`Erro ao atualizar recurso ${id}:`, error);
      throw error;
    }
  }
);
