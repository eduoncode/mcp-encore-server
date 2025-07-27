import { api } from "encore.dev/api";
import { ResourcesListResponse } from "../types/resource.types";
import log from "encore.dev/log";
import { resourcesRepository } from "../core/ResourceRepository";

interface SearchResourcesRequest {
  searchTerm: string;
}

export const searchToolsByDescription = api(
  {
    expose: true,
    method: "GET",
    path: "/resources/search",
  },
  async (req: SearchResourcesRequest): Promise<ResourcesListResponse> => {
    log.info(`Buscando recursos por descrição: ${req.searchTerm}`);

    try {
      const resources = await resourcesRepository.searchResourcesByDescription(
        req.searchTerm
      );
      const resourcesOutput = resources.map(resource => {
        const resourceData = resource.toJSON();
        return {
          id: resourceData.id,
          uri: resourceData.uri,
          name: resourceData.name,
          description: resourceData.description,
          mime_type: resourceData.mime_type,
          content_source_config: resourceData.content_source_config,
          createdAt: resourceData.createdAt,
          updatedAt: resourceData.updatedAt,
        };
      });
      return {
        resources: resourcesOutput,
        total: resourcesOutput.length,
      };
    } catch (error) {
      log.error("Erro ao buscar recurso por descrição:", error);
      throw new Error("Erro ao buscar recurso por descrição");
    }
  }
);
