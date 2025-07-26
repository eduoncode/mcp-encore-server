import { Sequelize } from "sequelize-typescript";

import log from "encore.dev/log";
import { Tool } from "../tools/models/Tool";
import { Resource } from "../resources/models";

export const SEQUELIZE_TYPESCRIPT_CONFIG = new Sequelize({
  database: process.env.DB_NAME || "encore_dev",
  dialect: "mssql",
  logging: process.env.DB_LOGGING === "true" ? log.info : false,
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "1433", 10),
  username: process.env.DB_USER || "sa",
  password: process.env.DB_PASSWORD || "EncorePassword123!",
  dialectOptions: {
    options: {
      encrypt: process.env.DATABASE_ENCRYPT === "true" ? true : false,
      trustServerCertificate:
        process.env.DATABASE_TRUST_SERVER_CERT === "true" ? true : false,
      requestTimeout: 30000,
      connectionTimeout: 30000,
    },
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

export const initializeModels = async (): Promise<void> => {
  try {
    await SEQUELIZE_TYPESCRIPT_CONFIG.authenticate();
    log.info(
      "Database connection established successfully with TypeScript models."
    );

    await Tool.initializeModel(SEQUELIZE_TYPESCRIPT_CONFIG);
    await Resource.initializeModel(SEQUELIZE_TYPESCRIPT_CONFIG);

    if (SEQUELIZE_TYPESCRIPT_CONFIG.models.Tool) {
      log.info("Tool model successfully registered.");
    } else {
      log.error("Failed to register Tool model.");
      throw new Error("Tool model registration failed");
    }

    if (process.env.DB_SYNCHRONIZE === "true") {
      log.info("Synchronizing models with database...");
      await SEQUELIZE_TYPESCRIPT_CONFIG.sync({
        force: false,
        alter: true,
      });
      log.info("Models synchronized with database successfully.");
    }
  } catch (error) {
    log.error("Unable to connect to the database:", error);
    throw error;
  }
};
export default SEQUELIZE_TYPESCRIPT_CONFIG;
