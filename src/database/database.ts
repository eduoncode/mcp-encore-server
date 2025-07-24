import { SQLDatabase } from "encore.dev/storage/sqldb";

const db = new SQLDatabase("mcp_database", {
  migrations: "./migrations",
});
