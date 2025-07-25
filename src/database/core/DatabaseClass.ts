import log from "encore.dev/log";
import { Sequelize } from "sequelize";
import { SEQUELIZE_CONFIG } from "../config";

export class Database {
  private sequelizeInstance: Sequelize;

  constructor(sequelizeInstance: Sequelize = SEQUELIZE_CONFIG) {
    this.sequelizeInstance = sequelizeInstance;
    log.info("Database initialized with Sequelize instance.");
  }

  getSequelize(): Sequelize {
    return this.sequelizeInstance;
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
      this.sequelizeInstance = SEQUELIZE_CONFIG;

      await this.sequelizeInstance.authenticate();
      log.info("Database connection recreated and established successfully.");
    } catch (error) {
      log.error("Failed to recreate database connection:", error);
      throw error;
    }
  }

  async isConnected(): Promise<boolean> {
    try {
      log.info("Attempting database connection with config:", {
        host: process.env.DB_HOST || "localhost",
        port: process.env.DB_PORT || "1433",
        database: process.env.DB_NAME || "encore_dev",
        username: process.env.DB_USER || "sa",
        encrypt: process.env.DATABASE_ENCRYPT === "true",
        trustServerCertificate:
          process.env.DATABASE_TRUST_SERVER_CERT === "true",
      });

      await this.sequelizeInstance.authenticate();
      return true;
    } catch (error: any) {
      log.error("Database connection check failed:", {
        error: error.message,
        code: error.original?.code,
        name: error.name,
      });
      return false;
    }
  }
}
