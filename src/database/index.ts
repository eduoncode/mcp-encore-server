// Modelos base e decorators
export * from "./models";

// Serviços de conexão e base
export * from "./connection";
export * from "./services";

// Sistema de registry
export * from "./registry";

// Tipos específicos do database (com alias para evitar conflitos)
export type {
  DatabaseConnectionConfig,
  RepositoryOptions,
  PaginationOptions,
  PaginatedResult,
  SearchOptions,
  RepositoryResult,
  BulkOperationOptions,
  OperationStats,
  CacheConfig,
  ModelMetadata as DatabaseModelMetadata,
  ModelFieldMetadata,
  IndexMetadata,
  AssociationMetadata,
  HookMetadata,
  MigrationConfig,
  MigrationStatus,
  BackupOptions,
  DatabaseHealth,
  AuditConfig,
  AuditLog,
} from "./types";

// Legacy exports para compatibilidade (deprecated)
export { Database } from "./core/Database";
export { ModelRegistry } from "./core/ModelRegistry";
