import { ModelRegistry } from "./ModelRegistry";

/**
 * Decorator para auto-registro de modelos
 * Simplifica o processo eliminando a necessidade de registro manual
 */
export function AutoRegister(tableName: string, schema: string = "dbo") {
  return function <T extends { new (...args: any[]): any }>(constructor: T): T {
    // Registra o modelo automaticamente
    ModelRegistry.register(constructor as any, tableName, schema);

    // Adiciona metadata ao modelo
    (constructor as any).tableName = tableName;
    (constructor as any).schema = schema;
    (constructor as any).autoRegistered = true;

    return constructor;
  };
}

/**
 * Decorator para campos JSON com validação automática
 * Elimina a necessidade de getters/setters manuais
 */
export function JsonField(
  options: {
    optional?: boolean;
    validate?: "schema" | "object" | "any";
    defaultValue?: any;
  } = {}
) {
  return function (target: any, propertyKey: string) {
    const {
      optional = true,
      validate = "object",
      defaultValue = null,
    } = options;

    // Armazena metadata para processamento posterior
    if (!target.constructor._jsonFields) {
      target.constructor._jsonFields = new Map();
    }

    target.constructor._jsonFields.set(propertyKey, {
      optional,
      validate,
      defaultValue,
      getter: function () {
        const rawValue = this.getDataValue(propertyKey);
        if (typeof rawValue === "string") {
          try {
            return JSON.parse(rawValue);
          } catch {
            return rawValue;
          }
        }
        return rawValue;
      },
      setter: function (value: any) {
        if (typeof value === "string") {
          this.setDataValue(propertyKey, value);
        } else {
          this.setDataValue(propertyKey, value ? JSON.stringify(value) : null);
        }
      },
      validator: createValidator(validate, optional),
    });
  };
}

/**
 * Cria validadores baseados no tipo especificado
 */
function createValidator(type: string, optional: boolean) {
  return function (value: any) {
    if (optional && (value === null || value === undefined || value === "")) {
      return; // Permite valores vazios para campos opcionais
    }

    if (type === "schema") {
      return validateSchema(value);
    } else if (type === "object") {
      return validateObject(value);
    }
    // 'any' não precisa de validação específica
  };
}

/**
 * Valida se o valor é um schema válido (para inputSchema)
 */
function validateSchema(value: any) {
  let parsedValue = value;

  if (typeof value === "string") {
    try {
      parsedValue = JSON.parse(value);
    } catch (error) {
      throw new Error("Input schema must be valid JSON");
    }
  }

  if (
    !parsedValue ||
    typeof parsedValue !== "object" ||
    Array.isArray(parsedValue)
  ) {
    throw new Error("Input schema must be a valid JSON object");
  }

  if (!parsedValue.type || !parsedValue.properties) {
    throw new Error("Input schema must have type and properties");
  }

  if (parsedValue.type !== "object") {
    throw new Error("Input schema type must be 'object'");
  }

  if (
    typeof parsedValue.properties !== "object" ||
    Array.isArray(parsedValue.properties)
  ) {
    throw new Error("Input schema properties must be an object");
  }
}

/**
 * Valida se o valor é um objeto JSON válido
 */
function validateObject(value: any) {
  if (typeof value === "string") {
    try {
      JSON.parse(value);
    } catch (error) {
      throw new Error("Invalid JSON format");
    }
  } else if (typeof value === "object") {
    try {
      JSON.stringify(value);
    } catch (error) {
      throw new Error("Invalid JSON object");
    }
  } else {
    throw new Error("Must be valid JSON string or object");
  }
}
