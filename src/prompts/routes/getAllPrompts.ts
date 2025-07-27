import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { promptsRepository } from "../core/PromptRepository";
import { PromptsListResponse } from "../types/prompt.types";
import { transformPromptToOutput } from "../../shared/utils/response.utils";

/**
 * Listar todos os prompts
 */
export const getAllPrompts = api(
  { expose: true, method: "GET", path: "/prompts" },
  async (): Promise<PromptsListResponse> => {
    log.info("Listando todos os prompts");

    try {
      const prompts = await promptsRepository.getAllPrompts();
      const promptsOutput = prompts.map(prompt =>
        transformPromptToOutput(prompt.toJSON())
      );

      return {
        prompts: promptsOutput,
        total: promptsOutput.length,
      };
    } catch (error) {
      log.error("Erro ao listar prompts:", error);
      throw new Error("Erro ao listar prompts");
    }
  }
);
