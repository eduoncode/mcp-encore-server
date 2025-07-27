import log from "encore.dev/log";
import { databaseService } from "../../database/database";
import { PromptCreationAttributes } from "../types/prompt.types";
import { Prompt } from "../models/Prompt";

export class PromptRepositoy {
  constructor() {
    log.info("\x1b[32mPromptRepositoy initialized\x1b[32m");
  }

  async createPrompt(promptData: PromptCreationAttributes) {
    await databaseService.ensureInitialized();

    const sequelize = databaseService.getSequelize();
    if (!sequelize.models.Prompts) {
      log.error("Prompt model is not registered in Sequelize instance");
      throw new Error("Prompt model is not properly initialized");
    }

    try {
      log.info("Prompt data received:", JSON.stringify(promptData, null, 2));

      if (!promptData.name || promptData.name.trim() === "") {
        throw new Error("name is required and cannot be empty");
      }

      if (
        !promptData.template_content ||
        promptData.template_content.trim() === ""
      ) {
        throw new Error("template_content is required and cannot be empty");
      }

      const prompt = await Prompt.create(promptData);
      log.info(`Prompt created successfully: ${prompt.name}`);
      return prompt;
    } catch (error: any) {
      if (error.name === "SequelizeValidationError") {
        log.error("Validation errors:");
        error.errors?.forEach((e: any) => {
          log.error(
            ` - Field: ${e.path}, Message: ${
              e.message
            }, Value: ${JSON.stringify(e.value)}`
          );
        });
      }
      log.error("Failed to create prompt:", {
        name: error.name,
        message: error.message,
        errors: error.errors,
      });
      throw error;
    }
  }
}

export const promptRepository = new PromptRepositoy();
