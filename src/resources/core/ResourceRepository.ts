import log from "encore.dev/log";
import { Resource } from "../models";
import { databaseService } from "../../database/database";
import { ResourceCreationAttributes } from "../types/resource.types";
import { Op } from "sequelize";
import { SequelizeValidationError } from "../../shared/interfaces/sequelize-validation.interface";

export class ResourceRepository {
  constructor() {
    log.info("\x1b[32mResourceRepository initialized\x1b[32m");
  }

  async createResource(
    resourceData: ResourceCreationAttributes
  ): Promise<Resource> {
    await databaseService.ensureInitialized();

    const sequelize = databaseService.getSequelize();
    if (!sequelize.models.Resource) {
      log.error("Resource model is not registered in Sequelize instance");
      throw new Error("Resource model is not properly initialized");
    }

    try {
      log.info(
        "Resource data received:",
        JSON.stringify(resourceData, null, 2)
      );

      if (!resourceData.uri || resourceData.uri.trim() === "") {
        throw new Error("uri is required and cannot be empty");
      }

      if (!resourceData.name || resourceData.name.trim() === "") {
        throw new Error("name is required and cannot be empty");
      }

      const resource = await Resource.create(resourceData);
      log.info(`Resource created successfully: ${resource.name}`);
      return resource;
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
      log.error("Failed to create resource:", {
        name: errorName,
        message: errorMessage,
        errors: (error as SequelizeValidationError).errors,
      });
      throw error;
    }
  }

  async getResourceById(id: number): Promise<Resource | null> {
    await databaseService.ensureInitialized();
    try {
      return await Resource.findByPk(id);
    } catch (error) {
      log.error(`Failed to get resource by ID ${id}:`, error);
      throw error;
    }
  }

  async getResourceByName(name: string): Promise<Resource | null> {
    await databaseService.ensureInitialized();
    try {
      return await Resource.findByName(name);
    } catch (error) {
      log.error(`Failed to get resource by name ${name}:`, error);
      throw error;
    }
  }

  async getAllResources(): Promise<Resource[]> {
    await databaseService.ensureInitialized();
    try {
      return await Resource.findAll({
        order: [["name", "ASC"]],
      });
    } catch (error) {
      log.error("Failed to get all resources:", error);
      throw error;
    }
  }

  async updateResource(
    id: number,
    updateData: Partial<ResourceCreationAttributes>
  ): Promise<Resource | null> {
    try {
      const resource = await Resource.findByPk(id);
      if (!resource) {
        return null;
      }

      await resource.update(updateData);
      log.info(`Resource updated successfully: ${resource.name}`);
      return resource;
    } catch (error) {
      log.error(`Failed to update resource ${id}:`, error);
      throw error;
    }
  }

  async deleteResource(id: number): Promise<boolean> {
    try {
      const resource = await Resource.findByPk(id);
      if (!resource) {
        return false;
      }

      await resource.destroy();
      log.info(`Resource deleted successfully: ${resource.name}`);
      return true;
    } catch (error) {
      log.error(`Failed to delete resource ${id}:`, error);
      throw error;
    }
  }

  async getResourcesPaginated(
    limit: number = 10,
    offset: number = 0
  ): Promise<{
    resources: Resource[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const { count, rows } = await Resource.findAndCountAll({
        limit,
        offset,
        order: [["name", "ASC"]],
      });

      return {
        resources: rows,
        total: count,
        hasMore: offset + limit < count,
      };
    } catch (error) {
      log.error("Failed to get paginated resources:", error);
      throw error;
    }
  }

  async searchResourcesByDescription(searchTerm: string): Promise<Resource[]> {
    try {
      return await Resource.findAll({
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

export const resourcesRepository = new ResourceRepository();
