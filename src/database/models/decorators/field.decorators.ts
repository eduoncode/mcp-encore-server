/**
 * Decorators para campos de modelos Sequelize
 * Fornecem funcionalidades avançadas para manipulação de dados
 */

/**
 * Opções para campos JSON
 */
export interface JsonFieldOptions {
  optional?: boolean;
  validate?: "schema" | "object" | "any";
  defaultValue?: any;
  schema?: Record<string, any>; // JSON Schema para validação
}

/**
 * Decorator para campos JSON com validação automática
 * Elimina a necessidade de getters/setters manuais
 *
 * @param options Configurações do campo JSON
 *
 * @example
 * ```typescript
 * @JsonField({
 *   validate: 'schema',
 *   schema: { type: 'object', properties: { name: { type: 'string' } } }
 * })
 * declare metadata: Record<string, any>;
 * ```
 */
export function JsonField(options: JsonFieldOptions = {}) {
  return function (target: any, propertyKey: string) {
    const {
      optional = true,
      validate = "object",
      defaultValue = null,
      schema,
    } = options;

    // Armazena metadata para processamento posterior
    if (!target.constructor._jsonFields) {
      target.constructor._jsonFields = new Map();
    }

    target.constructor._jsonFields.set(propertyKey, {
      optional,
      validate,
      defaultValue,
      schema,
      getter: function () {
        const rawValue = this.getDataValue(propertyKey);
        if (typeof rawValue === "string") {
          try {
            return JSON.parse(rawValue);
          } catch (error) {
            console.warn(
              `Failed to parse JSON for field ${propertyKey}:`,
              error
            );
            return rawValue;
          }
        }
        return rawValue;
      },
      setter: function (value: any) {
        if (value === null || value === undefined) {
          this.setDataValue(propertyKey, null);
        } else if (typeof value === "string") {
          // Valida se é JSON válido
          try {
            JSON.parse(value);
            this.setDataValue(propertyKey, value);
          } catch {
            throw new Error(`Invalid JSON for field ${propertyKey}`);
          }
        } else {
          this.setDataValue(propertyKey, JSON.stringify(value));
        }
      },
      validator: createJsonValidator(validate, optional, schema),
    });
  };
}

/**
 * Decorator para campos que devem ser criptografados
 * Automaticamente criptografa/descriptografa valores
 */
export function EncryptedField(
  options: {
    algorithm?: string;
    encoding?: "hex" | "base64";
  } = {}
) {
  return function (target: any, propertyKey: string) {
    const { algorithm = "aes-256-gcm", encoding = "hex" } = options;

    // Armazena metadata para campos criptografados
    if (!target.constructor._encryptedFields) {
      target.constructor._encryptedFields = new Map();
    }

    target.constructor._encryptedFields.set(propertyKey, {
      algorithm,
      encoding,
      getter: function () {
        const encrypted = this.getDataValue(propertyKey);
        if (!encrypted) {
          return null;
        }

        // TODO: Implementar descriptografia
        return encrypted;
      },
      setter: function (value: any) {
        if (!value) {
          this.setDataValue(propertyKey, null);
          return;
        }

        // TODO: Implementar criptografia
        this.setDataValue(propertyKey, value);
      },
    });
  };
}

/**
 * Decorator para campos que devem ser auditados
 * Registra mudanças no campo para auditoria
 */
export function AuditableField(
  options: {
    trackChanges?: boolean;
    logChanges?: boolean;
  } = {}
) {
  return function (target: any, propertyKey: string) {
    const { trackChanges = true, logChanges = false } = options;

    if (!target.constructor._auditableFields) {
      target.constructor._auditableFields = new Map();
    }

    target.constructor._auditableFields.set(propertyKey, {
      trackChanges,
      logChanges,
      originalValue: null,
      changeHistory: [],
    });
  };
}

/**
 * Decorator para campos computados
 * Calcula valores automaticamente baseado em outros campos
 */
export function ComputedField(computeFn: (instance: any) => any) {
  return function (target: any, propertyKey: string) {
    if (!target.constructor._computedFields) {
      target.constructor._computedFields = new Map();
    }

    target.constructor._computedFields.set(propertyKey, {
      computeFunction: computeFn,
      getter: function () {
        return computeFn(this);
      },
    });
  };
}

/**
 * Cria validador para campos JSON
 */
function createJsonValidator(
  type: "schema" | "object" | "any",
  optional: boolean,
  schema?: Record<string, any>
) {
  return function (value: any) {
    // Permite valores vazios para campos opcionais
    if (optional && (value === null || value === undefined || value === "")) {
      return;
    }

    // Validação básica de tipo
    if (type === "object" && value !== null && typeof value !== "object") {
      throw new Error("Value must be an object");
    }

    // Validação de schema JSON (implementação básica)
    if (type === "schema" && schema) {
      if (!validateJsonSchema(value, schema)) {
        throw new Error("Value does not match required schema");
      }
    }
  };
}

/**
 * Validação básica de JSON Schema
 * TODO: Implementar validação completa ou usar biblioteca externa
 */
function validateJsonSchema(value: any, schema: Record<string, any>): boolean {
  if (schema.type === "object" && typeof value !== "object") {
    return false;
  }

  if (schema.type === "string" && typeof value !== "string") {
    return false;
  }

  if (schema.type === "number" && typeof value !== "number") {
    return false;
  }

  // Validação básica - pode ser expandida
  return true;
}
