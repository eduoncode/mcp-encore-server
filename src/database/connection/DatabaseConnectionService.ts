import log from "encore.dev/log";
import { Sequelize } from "sequelize-typescript";
import type { Transaction } from "sequelize";

/**
 * Configurações de conexão com o banco de dados
 */
export interface DatabaseConfig {
  database: string;
  username: string;
  password: string;
  host: string;
  port: number;
  dialect: "postgres" | "mysql" | "mariadb" | "sqlite" | "mssql";
  logging?: boolean | ((sql: string, timing?: number) => void);
  pool?: {
    max: number;
    min: number;
    acquire: number;
    idle: number;
  };
}

/**
 * Serviço responsável pela conexão e gerenciamento do banco de dados
 * Implementa padrão Singleton para garantir uma única instância
 */
export class DatabaseConnectionService {
  private static instance: DatabaseConnectionService;
  private sequelizeInstance: Sequelize | null = null;
  private isInitialized: boolean = false;
  private config: DatabaseConfig;

  private constructor(config?: DatabaseConfig) {
    // Configuração padrão (pode ser sobrescrita)
    this.config = config || {
      database: process.env.DB_NAME || "mcp_encore",
      username: process.env.DB_USER || "postgres",
      password: process.env.DB_PASSWORD || "password",
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT || "5432"),
      dialect: "postgres",
      logging: process.env.NODE_ENV === "development",
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
    };
  }

  /**
   * Obtém a instância singleton do serviço
   */
  static getInstance(config?: DatabaseConfig): DatabaseConnectionService {
    if (!DatabaseConnectionService.instance) {
      DatabaseConnectionService.instance = new DatabaseConnectionService(
        config
      );
    }
    return DatabaseConnectionService.instance;
  }

  /**
   * Inicializa a conexão com o banco de dados
   */
  async initialize(): Promise<void> {
    if (this.isInitialized && this.sequelizeInstance) {
      return;
    }

    try {
      this.sequelizeInstance = new Sequelize({
        ...this.config,
        models: [], // Modelos serão adicionados pelo registry
      });

      await this.testConnection();
      this.isInitialized = true;

      log.info("Database connection initialized successfully");
    } catch (error) {
      log.error("Failed to initialize database connection:", error);
      throw new Error(`Database initialization failed: ${error}`);
    }
  }

  /**
   * Garante que a conexão esteja inicializada
   */
  async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }
  }

  /**
   * Obtém a instância do Sequelize
   */
  getSequelize(): Sequelize {
    if (!this.sequelizeInstance) {
      throw new Error("Database not initialized. Call initialize() first.");
    }
    return this.sequelizeInstance;
  }

  /**
   * Testa a conexão com o banco de dados
   */
  async testConnection(): Promise<void> {
    if (!this.sequelizeInstance) {
      throw new Error("Sequelize instance not initialized");
    }

    try {
      await this.sequelizeInstance.authenticate();
      log.info("Database connection test successful");
    } catch (error) {
      log.error("Database connection test failed:", error);
      throw error;
    }
  }

  /**
   * Reconecta ao banco de dados
   */
  async reconnect(): Promise<void> {
    if (this.sequelizeInstance) {
      await this.sequelizeInstance.close();
    }

    this.isInitialized = false;
    this.sequelizeInstance = null;

    await this.initialize();
  }

  /**
   * Fecha a conexão com o banco de dados
   */
  async close(): Promise<void> {
    if (this.sequelizeInstance) {
      await this.sequelizeInstance.close();
      this.sequelizeInstance = null;
      this.isInitialized = false;
      log.info("Database connection closed");
    }
  }

  /**
   * Inicia uma transação
   */
  async beginTransaction(): Promise<Transaction> {
    await this.ensureInitialized();
    return await this.getSequelize().transaction();
  }

  /**
   * Executa uma operação dentro de uma transação
   */
  async withTransaction<T>(
    operation: (transaction: Transaction) => Promise<T>
  ): Promise<T> {
    return await this.getSequelize().transaction(operation);
  }

  /**
   * Verifica se está conectado
   */
  get isConnected(): boolean {
    return this.isInitialized && this.sequelizeInstance !== null;
  }

  /**
   * Obtém informações sobre a conexão
   */
  getConnectionInfo(): Partial<DatabaseConfig> {
    return {
      database: this.config.database,
      host: this.config.host,
      port: this.config.port,
      dialect: this.config.dialect,
    };
  }
}
