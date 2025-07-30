import { ModelRegistry } from "../core/ModelRegistry";
import type { ModelClass } from "../core/ModelRegistry";

/**
 * Decorator para auto-registro de modelos
 * Simplifica o processo eliminando a necessidade de registro manual
 */
export function AutoRegister(tableName: string, schema: string = "dbo") {
  return function <T extends ModelClass>(constructor: T): T {
    // Registra o modelo automaticamente
    ModelRegistry.register(constructor, tableName, schema);

    // Adiciona metadata ao modelo
    (
      constructor as unknown as {
        tableName: string;
        schema: string;
        autoRegistered: boolean;
      }
    ).tableName = tableName;
    (
      constructor as unknown as {
        tableName: string;
        schema: string;
        autoRegistered: boolean;
      }
    ).schema = schema;
    (
      constructor as unknown as {
        tableName: string;
        schema: string;
        autoRegistered: boolean;
      }
    ).autoRegistered = true;

    return constructor;
  };
}
