import { Sequelize } from "sequelize-typescript";
import log from "encore.dev/log";
import { ModelRegistry } from "./core/ModelRegistry";

// Imports dos modelos (necessário para que os decorators sejam executados)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Tool } from "../tools/models/Tool";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Resource } from "../resources/models/Resource";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Prompt } from "../prompts/models/Prompt";

export const SEQUELIZE_TYPESCRIPT_CONFIG = new Sequelize({
  database: process.env.DB_NAME || "encore_dev",
  dialect: "mssql",
  logging: process.env.DB_LOGGING === "true" ? msg => log.info(msg) : false,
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
      "\x1b[7;49;36mDatabase connection established successfully with TypeScript models.\x1b[7;49;36m"
    );

    await ModelRegistry.initializeAll(SEQUELIZE_TYPESCRIPT_CONFIG);

    const registryInfo = ModelRegistry.getRegistryInfo();
    log.info(
      `\x1b[7;49;92mRegistered models: ${JSON.stringify(
        registryInfo
      )}\x1b[7;49;92m`
    );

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
