import log from "encore.dev/log";
import { Resource } from "../models";
import { databaseService } from "../../database/database";
import { ResourceCreationAttributes } from "../types/resource.types";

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
      log.error("Failed to create resource:", {
        name: error.name,
        message: error.message,
        errors: error.errors,
      });
      throw error;
    }
  }
}

export const resourcesRepository = new ResourceRepository();
