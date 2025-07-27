import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { resourcesRepository } from "../core/ResourceRepository";
import { ResourcesListResponse } from "../types/resource.types";
import { transformResourceToOutput } from "../../shared/utils/response.utils";

/**
 * Listar todos os recursos
 */
export const getAllResources = api(
  { expose: true, method: "GET", path: "/resources" },
  async (): Promise<ResourcesListResponse> => {
    log.info("Listando todos os recursos");

    try {
      const resources = await resourcesRepository.getAllResources();
      const resourcesOutput = resources.map(resource =>
        transformResourceToOutput(resource.toJSON())
      );

      return {
        resources: resourcesOutput,
        total: resourcesOutput.length,
      };
    } catch (error) {
      log.error("Erro ao listar recursos:", error);
      throw new Error("Erro ao listar recursos");
    }
  }
);
