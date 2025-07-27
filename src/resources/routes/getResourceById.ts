import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { resourcesRepository } from "../core/ResourceRepository";
import { ResourceResponse } from "../types/resource.types";
import { transformResourceToOutput } from "../../shared/utils/response.utils";

/**
 * Buscar recurso por ID
 */
export const getResourceById = api(
  { expose: true, method: "GET", path: "/resources/:id" },
  async ({ id }: { id: number }): Promise<ResourceResponse> => {
    log.info(`Buscando recurso por ID: ${id}`);

    try {
      const resource = await resourcesRepository.getResourceById(id);
      if (!resource) {
        throw new Error("Recurso não encontrado");
      }

      const resourceData = resource.toJSON();
      return {
        resource: transformResourceToOutput(resourceData),
      };
    } catch (error) {
      log.error("Erro ao buscar recurso:", error);
      throw new Error("Erro ao buscar recurso");
    }
  }
);
