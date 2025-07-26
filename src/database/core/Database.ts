import log from "encore.dev/log";
import { Sequelize } from "sequelize-typescript";
import { SEQUELIZE_TYPESCRIPT_CONFIG, initializeModels } from "../config";
import { Tool } from "../../tools/models/Tool";
import { Resource } from "../../resources/models";

export class Database {
  private sequelizeInstance: Sequelize;
  private modelsInitialized: boolean = false;

  constructor(sequelizeInstance: Sequelize = SEQUELIZE_TYPESCRIPT_CONFIG) {
    this.sequelizeInstance = sequelizeInstance;
    initializeModels();
    log.info("Database initialized with Sequelize TypeScript.");
  }

  getSequelize(): Sequelize {
    return this.sequelizeInstance;
  }

  async initializeModels(): Promise<void> {
    if (!this.modelsInitialized) {
      try {
        await initializeModels();

        if (!this.sequelizeInstance.models.Tool) {
          log.warn("Tool model not found, attempting manual registration...");
          await Tool.initializeModel(this.sequelizeInstance);
        }

        if (!this.sequelizeInstance.models.Tool) {
          log.error("Failed to register Tool model after manual attempt");
          throw new Error("Tool model initialization failed");
        }

        if (!this.sequelizeInstance.models.Resource) {
          log.warn(
            "Resource model not found, attempting manual registration..."
          );
          await Resource.initializeModel(this.sequelizeInstance);
        }

        if (!this.sequelizeInstance.models.Resource) {
          log.error("Failed to register Resource model after manual attempt");
          throw new Error("Resource model initialization failed");
        }
        await this.sequelizeInstance.getQueryInterface().showAllTables();

        this.modelsInitialized = true;
        log.info("TypeScript models initialized successfully.");
      } catch (error) {
        log.error("Failed to initialize TypeScript models:", error);
        throw error;
      }
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.sequelizeInstance.close();
      log.info("Database connection closed successfully.");
    } catch (error) {
      log.error("Failed to close database connection:", error);
      throw error;
    }
  }

  async recreateConnection(): Promise<void> {
    try {
      this.sequelizeInstance = SEQUELIZE_TYPESCRIPT_CONFIG;

      await this.sequelizeInstance.authenticate();

      this.modelsInitialized = false;
      await this.initializeModels();

      log.info("Database connection recreated and established successfully.");
    } catch (error) {
      log.error("Failed to recreate database connection:", error);
      throw error;
    }
  }

  async isConnected(): Promise<boolean> {
    try {
      await this.sequelizeInstance.authenticate();
      log.info("Database connection is healthy");
      return true;
    } catch (error: any) {
      log.error("Database connection failed:", {
        message: error.message,
        name: error.name,
        stack: error.stack,
      });
      return false;
    }
  }

  isModelsInitialized(): boolean {
    return this.modelsInitialized;
  }

  /**
   * Garante que os modelos estejam inicializados antes de qualquer operação
   * Este método deve ser chamado por todos os serviços que usam o banco de dados
   */
  async ensureInitialized(): Promise<void> {
    if (!this.modelsInitialized) {
      const isConnected = await this.isConnected();
      if (isConnected) {
        log.info("Database connection verified successfully");
        await this.initializeModels();

        if (!this.sequelizeInstance.models.Tool) {
          log.error("Tool model still not available after initialization");
          throw new Error("Failed to initialize Tool model properly");
        }

        if (!this.sequelizeInstance.models.Resource) {
          log.error("Tool model still not available after initialization");
          throw new Error("Failed to initialize Resource model properly");
        }

        log.info("All models verified and ready for use");
      } else {
        log.warn("Database connection could not be established");
        throw new Error("Database connection failed");
      }
    }
  }
}
