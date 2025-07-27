import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { PromptCreationAttributes } from "../types/prompt.types";
import { promptsRepository } from "../core/PromptRepository";

interface CreatePromptRequest {
  name: string;
  description?: string;
  template_content: string;
  arguments_schema?: string;
}

interface CreatePromptResponse {
  id: number;
  name: string;
  description: string;
  template_content: string;
  arguments_schema: string;
  createdAt: string;
  updatedAt: string;
}

export const createPrompt = api(
  {
    expose: true,
    method: "POST",
    path: "/prompt",
  },
  async (req: CreatePromptRequest): Promise<CreatePromptResponse> => {
    log.info(`Criando novo prompt: ${req.name}`);

    try {
      const promptData: PromptCreationAttributes = {
        name: req.name,
        description: req.description || "",
        arguments_schema: req.arguments_schema || "",
        template_content: req.template_content,
      };

      const prompt = await promptsRepository.createPrompt(promptData);
      return {
        ...prompt.toJSON(),
        createdAt: prompt.createdAt.toISOString() || "",
        updatedAt: prompt.updatedAt.toISOString() || "",
      };
    } catch (error) {
      log.error("Erro ao criar prompt:", error);
      throw new Error("Erro ao criar prompt");
    }
  }
);
