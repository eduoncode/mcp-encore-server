import { api } from "encore.dev/api";
import { toolsRepository } from "../core/ToolRepository";
import log from "encore.dev/log";

/**
 * Deletar uma ferramenta
 */
export const deleteTool = api(
  { expose: true, method: "DELETE", path: "/tools/:id" },
  async ({
    id,
  }: {
    id: number;
  }): Promise<{ success: boolean; message: string }> => {
    log.info(`Deletando ferramenta: ${id}`);

    try {
      const success = await toolsRepository.deleteTool(id);
      if (!success) {
        throw new Error("Ferramenta não encontrada");
      }
      return {
        success: true,
        message: "Ferramenta deletada com sucesso",
      };
    } catch (error) {
      log.error(`Erro ao deletar ferramenta ${id}:`, error);
      throw error;
    }
  }
);
