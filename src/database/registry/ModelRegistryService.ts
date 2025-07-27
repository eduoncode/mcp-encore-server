import log from "encore.dev/log";
import { Sequelize, ModelCtor } from "sequelize-typescript";

/**
 * Interface para classes de modelo com metadados estendidos
 */
export interface ModelClass extends ModelCtor {
  tableName: string;
  schemaName?: string; // Renomeado para evitar conflito
  autoRegistered?: boolean;
  isTemporary?: boolean;
  modelVersion?: string;
  initializeModel?: (sequelize: Sequelize) => Promise<void>;
}

/**
 * Interface para modelos registrados no sistema
 */
export interface RegisteredModel {
  modelClass: ModelClass;
  tableName: string;
  schema: string;
  registrationDate: Date;
  isAutoRegistered: boolean;
  metadata: ModelMetadata;
}

/**
 * Metadados do modelo
 */
export interface ModelMetadata {
  isTemporary?: boolean;
  version?: string;
  migrationInfo?: {
    description?: string;
    migrationFile?: string;
  };
  customProperties?: Record<string, any>;
}

/**
 * Serviço de registry centralizado para modelos Sequelize
 *
 * Responsabilidades:
 * - Registrar modelos automaticamente
 * - Gerenciar metadados dos modelos
 * - Inicializar modelos de forma organizada
 * - Fornecer informações sobre modelos registrados
 */
export class ModelRegistryService {
  private static instance: ModelRegistryService;
  private registeredModels: Map<string, RegisteredModel> = new Map();

  private constructor() {}

  /**
   * Obtém a instância singleton do registry
   */
  static getInstance(): ModelRegistryService {
    if (!ModelRegistryService.instance) {
      ModelRegistryService.instance = new ModelRegistryService();
    }
    return ModelRegistryService.instance;
  }

  /**
   * Registra um modelo no registry
   */
  static register(
    modelClass: ModelClass,
    tableName: string,
    schema: string = "dbo"
  ): void {
    const instance = ModelRegistryService.getInstance();
    instance.registerModel(modelClass, tableName, schema);
  }

  /**
   * Implementação da lógica de registro
   */
  private registerModel(
    modelClass: ModelClass,
    tableName: string,
    schema: string = "dbo"
  ): void {
    const key = `${schema}.${tableName}`;

    if (this.registeredModels.has(key)) {
      log.warn(`Model already registered: ${key}. Overwriting...`);
    }

    const metadata: ModelMetadata = {
      isTemporary: modelClass.isTemporary || false,
      version: modelClass.modelVersion,
      migrationInfo: (modelClass as any).migrationInfo,
      customProperties: this.extractCustomProperties(modelClass),
    };

    const registeredModel: RegisteredModel = {
      modelClass,
      tableName,
      schema,
      registrationDate: new Date(),
      isAutoRegistered: modelClass.autoRegistered || false,
      metadata,
    };

    this.registeredModels.set(key, registeredModel);

    log.info(`Model registered: ${modelClass.name} -> ${key}`, {
      tableName,
      schema,
      isAutoRegistered: registeredModel.isAutoRegistered,
      isTemporary: metadata.isTemporary,
    });
  }

  /**
   * Extrai propriedades customizadas do modelo
   */
  private extractCustomProperties(modelClass: ModelClass): Record<string, any> {
    const props: Record<string, any> = {};

    // Lista de propriedades conhecidas que devem ser ignoradas
    const knownProps = [
      "tableName",
      "schema",
      "autoRegistered",
      "isTemporary",
      "modelVersion",
      "migrationInfo",
      "initializeModel",
    ];

    for (const prop in modelClass) {
      if (
        !knownProps.includes(prop) &&
        typeof (modelClass as any)[prop] !== "function"
      ) {
        props[prop] = (modelClass as any)[prop];
      }
    }

    return props;
  }

  /**
   * Retorna todos os modelos registrados
   */
  static getRegisteredModels(): RegisteredModel[] {
    const instance = ModelRegistryService.getInstance();
    return Array.from(instance.registeredModels.values());
  }

  /**
   * Retorna um modelo específico pelo nome da tabela
   */
  static getModel(
    tableName: string,
    schema: string = "dbo"
  ): RegisteredModel | undefined {
    const instance = ModelRegistryService.getInstance();
    const key = `${schema}.${tableName}`;
    return instance.registeredModels.get(key);
  }

  /**
   * Verifica se um modelo está registrado
   */
  static isRegistered(tableName: string, schema: string = "dbo"): boolean {
    return ModelRegistryService.getModel(tableName, schema) !== undefined;
  }

  /**
   * Inicializa todos os modelos registrados no Sequelize
   */
  static async initializeAll(sequelize: Sequelize): Promise<void> {
    const models = ModelRegistryService.getRegisteredModels();

    log.info(`Initializing ${models.length} registered models...`);

    try {
      // Separa modelos normais de temporários
      const normalModels = models.filter((m) => !m.metadata.isTemporary);
      const temporaryModels = models.filter((m) => m.metadata.isTemporary);

      // Inicializa modelos normais primeiro
      if (normalModels.length > 0) {
        const normalModelClasses = normalModels.map(
          (m) => m.modelClass as ModelCtor
        );
        sequelize.addModels(normalModelClasses);
        log.info(`Added ${normalModels.length} normal models to Sequelize`);
      }

      // Inicializa modelos temporários
      if (temporaryModels.length > 0) {
        const tempModelClasses = temporaryModels.map(
          (m) => m.modelClass as ModelCtor
        );
        sequelize.addModels(tempModelClasses);
        log.info(
          `Added ${temporaryModels.length} temporary models to Sequelize`
        );
      }

      // Executa inicialização customizada para cada modelo
      for (const model of models) {
        if (model.modelClass.initializeModel) {
          await model.modelClass.initializeModel(sequelize);
          log.info(
            `Custom initialization completed for ${model.modelClass.name}`
          );
        }
      }

      log.info("All models initialized successfully");
    } catch (error) {
      log.error("Failed to initialize models:", error);
      throw new Error(`Model initialization failed: ${error}`);
    }
  }

  /**
   * Remove um modelo do registry
   */
  static unregister(tableName: string, schema: string = "dbo"): boolean {
    const instance = ModelRegistryService.getInstance();
    const key = `${schema}.${tableName}`;

    if (instance.registeredModels.delete(key)) {
      log.info(`Model unregistered: ${key}`);
      return true;
    }

    return false;
  }

  /**
   * Limpa todos os modelos registrados (útil para testes)
   */
  static clear(): void {
    const instance = ModelRegistryService.getInstance();
    instance.registeredModels.clear();
    log.info("All models cleared from registry");
  }

  /**
   * Obtém estatísticas do registry
   */
  static getStats(): {
    total: number;
    autoRegistered: number;
    temporary: number;
    withMigrations: number;
  } {
    const models = ModelRegistryService.getRegisteredModels();

    return {
      total: models.length,
      autoRegistered: models.filter((m) => m.isAutoRegistered).length,
      temporary: models.filter((m) => m.metadata.isTemporary).length,
      withMigrations: models.filter((m) => m.metadata.migrationInfo).length,
    };
  }
}
