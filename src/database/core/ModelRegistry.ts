import log from "encore.dev/log";
import { Sequelize, ModelCtor } from "sequelize-typescript";
import { Model } from "sequelize-typescript";

interface ModelClass extends ModelCtor {
  tableName: string;
  initializeModel?: (sequelize: Sequelize) => Promise<void>;
}

interface RegisteredModel {
  modelClass: ModelClass;
  tableName: string;
  schema: string;
}

/**
 * Registry centralizado para modelos Sequelize
 * Permite auto-discovery e inicialização automática
 */
export class ModelRegistry {
  private static registeredModels: Map<string, RegisteredModel> = new Map();

  /**
   * Registra um modelo no registry
   */
  static register(
    modelClass: ModelClass,
    tableName: string,
    schema: string = "dbo"
  ): void {
    const key = `${schema}.${tableName}`;

    this.registeredModels.set(key, {
      modelClass,
      tableName,
      schema,
    });

    log.info(`\x1b[35mModel registered: ${modelClass.name} -> ${key}\x1b[35m`);
  }

  /**
   * Retorna todos os modelos registrados
   */
  static getRegisteredModels(): RegisteredModel[] {
    return Array.from(this.registeredModels.values());
  }

  /**
   * Inicializa todos os modelos registrados
   */
  static async initializeAll(sequelize: Sequelize): Promise<void> {
    const models = this.getRegisteredModels();

    log.info(
      `\x1b[7;49;36mInitializing ${models.length} registered models...\x1b[7;49;36m`
    );

    // Primeiro, adiciona todos os modelos ao Sequelize
    const modelClasses = models.map((m) => m.modelClass);
    sequelize.addModels(modelClasses);

    // Depois, executa inicialização customizada se existir
    for (const { modelClass, tableName, schema } of models) {
      try {
        if (modelClass.initializeModel) {
          await modelClass.initializeModel(sequelize);
        } else {
          // Inicialização padrão - verifica se tabela existe
          await this.defaultInitialize(
            sequelize,
            modelClass,
            tableName,
            schema
          );
        }

        if (sequelize.models[modelClass.name]) {
          log.info(
            `\x1b[7;49;36m${modelClass.name} model successfully registered\x1b[7;49;36m`
          );
        } else {
          log.error(`❌ Failed to register ${modelClass.name} model`);
          throw new Error(`${modelClass.name} model registration failed`);
        }
      } catch (error) {
        log.error(`Error initializing ${modelClass.name}:`, error);
        throw error;
      }
    }

    log.info("\x1b[7;49;92mAll models initialized successfully\x1b[7;49;92m");
  }

  /**
   * Inicialização padrão para modelos simples
   */
  private static async defaultInitialize(
    sequelize: Sequelize,
    modelClass: ModelClass,
    tableName: string,
    schema: string
  ): Promise<void> {
    try {
      const queryInterface = sequelize.getQueryInterface();
      const tableExists = await this.checkTableExists(
        queryInterface,
        tableName,
        schema
      );

      if (!tableExists) {
        log.info(`Table ${schema}.${tableName} does not exist, creating...`);
        await sequelize.models[modelClass.name].sync({ force: false });
        log.info(`Table ${schema}.${tableName} created successfully`);
      } else {
        return;
      }
    } catch (error) {
      log.error(`Error checking/creating table ${schema}.${tableName}:`, error);
      throw error;
    }
  }

  /**
   * Verifica se uma tabela existe (compatível com SQL Server)
   */
  private static async checkTableExists(
    queryInterface: any,
    tableName: string,
    schema: string
  ): Promise<boolean> {
    const tables = await queryInterface.showAllTables();

    return tables.some((table: any) => {
      let tableNameFromDb: string;

      // Handle different return formats from SQL Server
      if (typeof table === "string") {
        tableNameFromDb = table;
      } else if (typeof table === "object" && table.tableName) {
        tableNameFromDb = table.tableName;
      } else if (typeof table === "object" && table.TABLE_NAME) {
        tableNameFromDb = table.TABLE_NAME;
      } else if (typeof table === "object" && table.name) {
        tableNameFromDb = table.name;
      } else {
        tableNameFromDb = String(table);
      }

      const lowerTableName = tableNameFromDb.toLowerCase();
      const targetTable = tableName.toLowerCase();
      const targetWithSchema = `${schema.toLowerCase()}.${targetTable}`;

      return (
        lowerTableName === targetTable ||
        lowerTableName === targetWithSchema ||
        lowerTableName.endsWith(`.${targetTable}`)
      );
    });
  }

  /**
   * Limpa o registry (útil para testes)
   */
  static clear(): void {
    this.registeredModels.clear();
    log.info("Model registry cleared");
  }

  /**
   * Retorna informações sobre os modelos registrados
   */
  static getRegistryInfo(): { name: string; table: string; schema: string }[] {
    return Array.from(this.registeredModels.values()).map((model) => ({
      name: model.modelClass.name,
      table: model.tableName,
      schema: model.schema,
    }));
  }
}
