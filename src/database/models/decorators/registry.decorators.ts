import { ModelRegistryService } from "../../registry";

/**
 * Decorator para auto-registro de modelos no registry
 *
 * Simplifica o processo eliminando a necessidade de registro manual
 * dos modelos Sequelize
 *
 * @param tableName Nome da tabela no banco de dados
 * @param schema Schema da tabela (padrão: 'dbo')
 *
 * @example
 * ```typescript
 * @AutoRegister('users', 'public')
 * @Table({ tableName: 'users' })
 * export class User extends BaseModel {
 *   // ...
 * }
 * ```
 */
export function AutoRegister(tableName: string, schema: string = "dbo") {
  return function <T extends { new (...args: any[]): any }>(constructor: T): T {
    // Registra o modelo automaticamente no registry
    ModelRegistryService.register(constructor as any, tableName, schema);

    // Adiciona metadata ao modelo para facilitar debugging e introspection
    (constructor as any).tableName = tableName;
    (constructor as any).schema = schema;
    (constructor as any).autoRegistered = true;
    (constructor as any).registrationTimestamp = new Date();

    return constructor;
  };
}

/**
 * Decorator para marcar uma tabela como temporária
 * Útil para testes ou processamento temporário de dados
 *
 * @param options Opções para tabela temporária
 */
export function TemporaryTable(
  options: {
    dropOnDisconnect?: boolean;
    prefix?: string;
  } = {}
) {
  return function <T extends { new (...args: any[]): any }>(constructor: T): T {
    const { dropOnDisconnect = true, prefix = "temp_" } = options;

    // Adiciona metadata para tabela temporária
    (constructor as any).isTemporary = true;
    (constructor as any).dropOnDisconnect = dropOnDisconnect;
    (constructor as any).tablePrefix = prefix;

    return constructor;
  };
}

/**
 * Decorator para marcar modelos que devem ser migrados
 * Ajuda no controle de versionamento de modelos
 *
 * @param version Versão do modelo
 * @param migrationInfo Informações sobre a migração
 */
export function Migratable(
  version: string,
  migrationInfo?: {
    description?: string;
    migrationFile?: string;
  }
) {
  return function <T extends { new (...args: any[]): any }>(constructor: T): T {
    (constructor as any).modelVersion = version;
    (constructor as any).migrationInfo = migrationInfo;
    (constructor as any).isMigratable = true;

    return constructor;
  };
}
