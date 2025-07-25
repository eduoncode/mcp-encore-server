import { Sequelize } from "sequelize";

export const SEQUELIZE_CONFIG = new Sequelize({
  database: process.env.DB_NAME || "encore_dev",
  dialect: "mssql",
  logging: process.env.DB_LOGGING === "true" ? console.log : false,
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
