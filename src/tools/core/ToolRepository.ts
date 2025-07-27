import log from "encore.dev/log";
import { Op } from "sequelize";
import { Tool } from "../models";
import type { ToolCreationAttributes } from "../types/tool.types";

import { databaseService } from "../../database/database";
import { SequelizeValidationError } from "../../shared/interfaces/sequelize-validation.interface";

class ToolRepository {
  constructor() {
    log.info("\x1b[32mToolsRepository initialized\x1b[32m");
  }

  /**
   * Criar uma nova ferramenta
   */
  async createTool(toolData: ToolCreationAttributes): Promise<Tool> {
    await databaseService.ensureInitialized();

    const sequelize = databaseService.getSequelize();
    if (!sequelize.models.Tool) {
      log.error("Tool model is not registered in Sequelize instance");
      throw new Error("Tool model is not properly initialized");
    }

    try {
      log.info("Tool data received:", JSON.stringify(toolData, null, 2));

      if (!toolData.name || toolData.name.trim() === "") {
        throw new Error("Name is required and cannot be empty");
      }

      if (!toolData.description || toolData.description.trim() === "") {
        throw new Error("Description is required and cannot be empty");
      }

      if (
        !toolData.implementationPath ||
        toolData.implementationPath.trim() === ""
      ) {
        throw new Error("Implementation path is required and cannot be empty");
      }

      if (!toolData.inputSchema || typeof toolData.inputSchema !== "object") {
        throw new Error("Input schema is required and must be an object");
      }

      if (!toolData.inputSchema.type || !toolData.inputSchema.properties) {
        throw new Error(
          "Input schema must have 'type' and 'properties' fields"
        );
      }

      const tool = await Tool.create(toolData);
      log.info(`Tool created successfully: ${tool.name}`);
      return tool;
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "SequelizeValidationError") {
        log.error("Validation errors:");
        const validationError = error as SequelizeValidationError;
        validationError.errors?.forEach(e => {
          log.error(
            `  - Field: ${e.path}, Message: ${
              e.message
            }, Value: ${JSON.stringify(e.value)}`
          );
        });
      }
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      const errorName = error instanceof Error ? error.name : "Unknown";
      log.error("Failed to create tool:", {
        name: errorName,
        message: errorMessage,
        errors: (error as SequelizeValidationError).errors,
      });
      throw error;
    }
  }

  /**
   * Buscar ferramenta por ID
   */
  async getToolById(id: number): Promise<Tool | null> {
    await databaseService.ensureInitialized();
    try {
      return await Tool.findByPk(id);
    } catch (error) {
      log.error(`Failed to get tool by ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Buscar ferramenta por nome
   */
  async getToolByName(name: string): Promise<Tool | null> {
    await databaseService.ensureInitialized();
    try {
      return await Tool.findByName(name);
    } catch (error) {
      log.error(`Failed to get tool by name ${name}:`, error);
      throw error;
    }
  }

  /**
   * Listar todas as ferramentas
   */
  async getAllTools(): Promise<Tool[]> {
    await databaseService.ensureInitialized();
    try {
      return await Tool.findAll({
        order: [["name", "ASC"]],
      });
    } catch (error) {
      log.error("Failed to get all tools:", error);
      throw error;
    }
  }

  /**
   * Buscar ferramentas por caminho de implementação
   */
  async getToolsByImplementationPath(path: string): Promise<Tool[]> {
    try {
      return await Tool.findByImplementationPath(path);
    } catch (error) {
      log.error(`Failed to get tools by implementation path ${path}:`, error);
      throw error;
    }
  }

  /**
   * Buscar ferramentas somente leitura
   */
  async getReadOnlyTools(): Promise<Tool[]> {
    try {
      return await Tool.findReadOnlyTools();
    } catch (error) {
      log.error("Failed to get read-only tools:", error);
      throw error;
    }
  }

  /**
   * Buscar ferramentas destrutivas
   */
  async getDestructiveTools(): Promise<Tool[]> {
    try {
      return await Tool.findDestructiveTools();
    } catch (error) {
      log.error("Failed to get destructive tools:", error);
      throw error;
    }
  }

  /**
   * Atualizar uma ferramenta
   */
  async updateTool(
    id: number,
    updateData: Partial<ToolCreationAttributes>
  ): Promise<Tool | null> {
    try {
      const tool = await Tool.findByPk(id);
      if (!tool) {
        return null;
      }

      await tool.update(updateData);
      log.info(`Tool updated successfully: ${tool.name}`);
      return tool;
    } catch (error) {
      log.error(`Failed to update tool ${id}:`, error);
      throw error;
    }
  }

  /**
   * Deletar uma ferramenta
   */
  async deleteTool(id: number): Promise<boolean> {
    try {
      const tool = await Tool.findByPk(id);
      if (!tool) {
        return false;
      }

      await tool.destroy();
      log.info(`Tool deleted successfully: ${tool.name}`);
      return true;
    } catch (error) {
      log.error(`Failed to delete tool ${id}:`, error);
      throw error;
    }
  }

  /**
   * Verificar se uma ferramenta existe por nome
   */
  async toolExists(name: string): Promise<boolean> {
    try {
      const tool = await Tool.findByName(name);
      return tool !== null;
    } catch (error) {
      log.error(`Failed to check if tool exists ${name}:`, error);
      throw error;
    }
  }

  /**
   * Buscar ferramentas com paginação
   */
  async getToolsPaginated(
    limit: number = 10,
    offset: number = 0
  ): Promise<{
    tools: Tool[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const { count, rows } = await Tool.findAndCountAll({
        limit,
        offset,
        order: [["name", "ASC"]],
      });

      return {
        tools: rows,
        total: count,
        hasMore: offset + limit < count,
      };
    } catch (error) {
      log.error("Failed to get paginated tools:", error);
      throw error;
    }
  }

  /**
   * Buscar ferramentas por descrição (busca parcial)
   */
  async searchToolsByDescription(searchTerm: string): Promise<Tool[]> {
    try {
      return await Tool.findAll({
        where: {
          description: {
            [Op.like]: `%${searchTerm}%`,
          },
        },
        order: [["name", "ASC"]],
      });
    } catch (error) {
      log.error(
        `Failed to search tools by description "${searchTerm}":`,
        error
      );
      throw error;
    }
  }
}

export const toolsRepository = new ToolRepository();
