import type {
  Transaction,
  QueryOptions,
  FindOptions,
  CreateOptions,
  UpdateOptions,
  DestroyOptions,
} from "sequelize";

/**
 * Configurações de conexão de banco de dados
 */
export interface DatabaseConnectionConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  dialect: "postgres" | "mysql" | "mariadb" | "sqlite" | "mssql";
  schema?: string;
  ssl?:
    | boolean
    | {
        require?: boolean;
        rejectUnauthorized?: boolean;
        ca?: string;
        cert?: string;
        key?: string;
      };
  pool?: {
    max: number;
    min: number;
    acquire: number;
    idle: number;
    evict?: number;
  };
  logging?: boolean | ((sql: string, timing?: number) => void);
  timezone?: string;
}

/**
 * Opções para operações de repository
 */
export interface RepositoryOptions {
  transaction?: Transaction;
  include?: any[];
  attributes?: string[];
  paranoid?: boolean;
  lock?: boolean;
  raw?: boolean;
}

/**
 * Parâmetros para consultas paginadas
 */
export interface PaginationOptions {
  page: number;
  limit: number;
  offset?: number;
}

/**
 * Resultado de consulta paginada
 */
export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

/**
 * Opções para busca/filtros
 */
export interface SearchOptions {
  query?: string;
  filters?: Record<string, any>;
  sort?: {
    field: string;
    direction: "ASC" | "DESC";
  }[];
  include?: string[];
}

/**
 * Resultado de operação do repository
 */
export interface RepositoryResult<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: any;
}

/**
 * Opções para operações em lote
 */
export interface BulkOperationOptions {
  batchSize?: number;
  transaction?: Transaction;
  validate?: boolean;
  hooks?: boolean;
  ignoreDuplicates?: boolean;
  updateOnDuplicate?: string[];
}

/**
 * Estatísticas de operação
 */
export interface OperationStats {
  duration: number;
  recordsAffected: number;
  queriesExecuted: number;
  cacheHits?: number;
  cacheMisses?: number;
}

/**
 * Configurações de cache
 */
export interface CacheConfig {
  enabled: boolean;
  ttl: number; // Time to live em segundos
  prefix: string;
  driver: "memory" | "redis" | "file";
  options?: Record<string, any>;
}

/**
 * Metadados de modelo
 */
export interface ModelMetadata {
  tableName: string;
  schema: string;
  fields: ModelFieldMetadata[];
  indexes: IndexMetadata[];
  associations: AssociationMetadata[];
  hooks: HookMetadata[];
}

/**
 * Metadados de campo do modelo
 */
export interface ModelFieldMetadata {
  name: string;
  type: string;
  allowNull: boolean;
  primaryKey: boolean;
  unique: boolean;
  autoIncrement: boolean;
  defaultValue?: any;
  validation?: Record<string, any>;
}

/**
 * Metadados de índice
 */
export interface IndexMetadata {
  name: string;
  fields: string[];
  unique: boolean;
  type?: string;
  where?: Record<string, any>;
}

/**
 * Metadados de associação
 */
export interface AssociationMetadata {
  name: string;
  type: "hasOne" | "hasMany" | "belongsTo" | "belongsToMany";
  target: string;
  foreignKey?: string;
  sourceKey?: string;
  through?: string;
}

/**
 * Metadados de hook
 */
export interface HookMetadata {
  name: string;
  type:
    | "beforeCreate"
    | "afterCreate"
    | "beforeUpdate"
    | "afterUpdate"
    | "beforeDestroy"
    | "afterDestroy";
  function: string;
}

/**
 * Configuração de migração
 */
export interface MigrationConfig {
  tableName: string;
  columnName: string;
  path: string;
  pattern: string;
  loggerLevel: "debug" | "info" | "warn" | "error";
}

/**
 * Status de migração
 */
export interface MigrationStatus {
  name: string;
  appliedAt: Date;
  checksum: string;
  executionTime: number;
}

/**
 * Opções para backup/restore
 */
export interface BackupOptions {
  tables?: string[];
  data?: boolean;
  schema?: boolean;
  format: "sql" | "json" | "csv";
  compression?: boolean;
  encryption?: {
    algorithm: string;
    key: string;
  };
}

/**
 * Health check do banco de dados
 */
export interface DatabaseHealth {
  status: "healthy" | "degraded" | "unhealthy";
  timestamp: Date;
  responseTime: number;
  activeConnections: number;
  poolStatus: {
    size: number;
    used: number;
    waiting: number;
  };
  lastError?: string;
  uptime: number;
}

/**
 * Configuração de auditoria
 */
export interface AuditConfig {
  enabled: boolean;
  tableName: string;
  trackChanges: boolean;
  logQueries: boolean;
  retentionPeriod: number; // dias
  excludeTables?: string[];
  includeOnlyTables?: string[];
}

/**
 * Log de auditoria
 */
export interface AuditLog {
  id: string;
  timestamp: Date;
  operation: "INSERT" | "UPDATE" | "DELETE" | "SELECT";
  tableName: string;
  recordId?: string;
  userId?: string;
  changes?: Record<string, { old: any; new: any }>;
  query?: string;
  duration: number;
}
