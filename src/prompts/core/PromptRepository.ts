import log from "encore.dev/log";
import { databaseService } from "../../database/database";
import { PromptCreationAttributes } from "../types/prompt.types";
import { Prompt } from "../models/Prompt";
import { SequelizeValidationError } from "../../shared/interfaces/sequelize-validation.interface";

export class PromptRepository {
  constructor() {
    log.info("\x1b[32mPromptRepository initialized\x1b[32m");
  }

  async createPrompt(promptData: PromptCreationAttributes) {
    await databaseService.ensureInitialized();

    const sequelize = databaseService.getSequelize();
    if (!sequelize.models.Prompt) {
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
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "SequelizeValidationError") {
        log.error("Validation errors:");
        const validationError = error as SequelizeValidationError;
        validationError.errors?.forEach(e => {
          log.error(
            ` - Field: ${e.path}, Message: ${
              e.message
            }, Value: ${JSON.stringify(e.value)}`
          );
        });
      }
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      const errorName = error instanceof Error ? error.name : "Unknown";
      log.error("Failed to create prompt:", {
        name: errorName,
        message: errorMessage,
        errors: (error as SequelizeValidationError).errors,
      });
      throw error;
    }
  }

  async getAllPrompts() {
    await databaseService.ensureInitialized();

    try {
      const prompts = await Prompt.findAll({
        order: [["createdAt", "DESC"]],
      });
      log.info(`Found ${prompts.length} prompts`);
      return prompts;
    } catch (error) {
      log.error("Failed to get all prompts:", error);
      throw error;
    }
  }

  async getPromptById(id: number) {
    await databaseService.ensureInitialized();

    try {
      const prompt = await Prompt.findByPk(id);
      if (prompt) {
        log.info(`Found prompt: ${prompt.name}`);
      } else {
        log.warn(`Prompt not found with id: ${id}`);
      }
      return prompt;
    } catch (error) {
      log.error("Failed to get prompt by id:", error);
      throw error;
    }
  }

  async getPromptByName(name: string) {
    await databaseService.ensureInitialized();

    try {
      const prompt = await Prompt.findOne({ where: { name } });
      if (prompt) {
        log.info(`Found prompt: ${prompt.name}`);
      } else {
        log.warn(`Prompt not found with name: ${name}`);
      }
      return prompt;
    } catch (error) {
      log.error("Failed to get prompt by name:", error);
      throw error;
    }
  }

  async getPromptsPaginated(limit: number, offset: number) {
    await databaseService.ensureInitialized();

    try {
      const { count, rows } = await Prompt.findAndCountAll({
        limit,
        offset,
        order: [["createdAt", "DESC"]],
      });

      log.info(
        `Found ${rows.length} prompts (page: ${Math.floor(offset / limit) + 1})`
      );
      return {
        prompts: rows,
        total: count,
        hasMore: offset + limit < count,
      };
    } catch (error) {
      log.error("Failed to get paginated prompts:", error);
      throw error;
    }
  }
}

export const promptsRepository = new PromptRepository();
