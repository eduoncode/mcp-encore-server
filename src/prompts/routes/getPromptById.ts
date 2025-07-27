import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { promptsRepository } from "../core/PromptRepository";
import { PromptResponse } from "../types/prompt.types";
import { transformPromptToOutput } from "../../shared/utils/response.utils";

/**
 * Buscar prompt por ID
 */
export const getPromptById = api(
  { expose: true, method: "GET", path: "/prompts/:id" },
  async ({ id }: { id: number }): Promise<PromptResponse> => {
    log.info(`Buscando prompt por ID: ${id}`);

    try {
      const prompt = await promptsRepository.getPromptById(id);
      if (!prompt) {
        throw new Error("Prompt não encontrado");
      }

      const promptData = prompt.toJSON();
      return {
        prompt: transformPromptToOutput(promptData),
      };
    } catch (error) {
      log.error("Erro ao buscar prompt:", error);
      throw new Error("Erro ao buscar prompt");
    }
  }
);
