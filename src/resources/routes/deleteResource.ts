import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { resourcesRepository } from "../core/ResourceRepository";

export const deleteResource = api(
  {
    expose: true,
    method: "DELETE",
    path: "/resources/:id",
  },
  async ({
    id,
  }: {
    id: number;
  }): Promise<{ success: boolean; message: string }> => {
    log.info(`Deletando recurso: ${id}`);

    try {
      const success = await resourcesRepository.deleteResource(id);
      if (!success) {
        throw new Error("Recurso não encotrado");
      }
      return {
        success: true,
        message: "Recurso deletado com sucesso",
      };
    } catch (error) {
      log.error(`Erro ao deletar recurso ${id}:`, error);
      throw error;
    }
  }
);
