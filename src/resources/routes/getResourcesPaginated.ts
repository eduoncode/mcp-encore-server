import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { resourcesRepository } from "../core/ResourceRepository";
import { ResourcesListResponse } from "../types/resource.types";
import { transformResourceToOutput } from "../../shared/utils/response.utils";

interface PaginatedResourcesRequest {
  limit?: number;
  offset?: number;
}

/**
 * Listar recursos com paginação
 */
export const getResourcesPaginated = api(
  { expose: true, method: "GET", path: "/resources/paginated" },
  async (req: PaginatedResourcesRequest): Promise<ResourcesListResponse> => {
    const { limit = 10, offset = 0 } = req;
    log.info(`Listando recursos paginados: limit=${limit}, offset=${offset}`);

    try {
      const result = await resourcesRepository.getResourcesPaginated(
        limit,
        offset
      );
      const resourcesOutput = result.resources.map(resource =>
        transformResourceToOutput(resource.toJSON())
      );

      return {
        resources: resourcesOutput,
        total: result.total,
        hasMore: result.hasMore,
      };
    } catch (error) {
      log.error("Erro ao listar recursos paginados:", error);
      throw new Error("Erro ao listar recursos paginados");
    }
  }
);
