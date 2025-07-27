import { DataType, AllowNull, Column } from "sequelize-typescript";

/**
 * Configurações para campos string
 */
export interface StringFieldOptions {
  required?: boolean;
  unique?: boolean;
  length?: [number, number];
  defaultValue?: string;
}

/**
 * Configurações para campos JSON
 */
export interface JsonFieldOptions {
  required?: boolean;
  validate?: "schema" | "object" | "any";
  defaultValue?: any;
}

/**
 * Factory para criar campos string padronizados
 */
export function createStringField(options: StringFieldOptions = {}) {
  const {
    required = false,
    unique = false,
    length = [1, 255],
    defaultValue,
  } = options;

  return function (target: any, propertyKey: string) {
    const decorators = [
      AllowNull(!required),
      Column({
        type: DataType.STRING,
        unique,
        defaultValue,
        validate: {
          ...(required && { notEmpty: true }),
          len: length,
        },
      }),
    ];

    // Aplica os decorators em sequência
    decorators.forEach((decorator) => decorator(target, propertyKey));
  };
}

/**
 * Factory para criar campos de texto longo
 */
export function createTextField(
  options: { required?: boolean; maxLength?: number } = {}
) {
  const { required = false, maxLength } = options;

  return function (target: any, propertyKey: string) {
    const decorators = [
      AllowNull(!required),
      Column({
        type: DataType.TEXT,
        validate: {
          ...(required && { notEmpty: true }),
          ...(maxLength && { len: [0, maxLength] }),
        },
      }),
    ];

    decorators.forEach((decorator) => decorator(target, propertyKey));
  };
}

/**
 * Factory para criar campos JSON com validação automática
 */
export function createJsonField(options: JsonFieldOptions = {}) {
  const {
    required = false,
    validate = "object",
    defaultValue = null,
  } = options;

  return function (target: any, propertyKey: string) {
    const decorators = [
      AllowNull(!required),
      Column({
        type: DataType.TEXT,
        defaultValue,
        validate: {
          ...(required && { notEmpty: true }),
          isValidJson(value: any) {
            if (
              !required &&
              (value === null || value === undefined || value === "")
            ) {
              return; // Permite valores vazios para campos opcionais
            }

            if (validate === "schema") {
              validateSchema(value);
            } else if (validate === "object") {
              validateObject(value);
            }
            // 'any' não precisa de validação específica
          },
        },
        get() {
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
        set(value: any) {
          if (typeof value === "string") {
            this.setDataValue(propertyKey, value);
          } else {
            this.setDataValue(
              propertyKey,
              value ? JSON.stringify(value) : null
            );
          }
        },
      }),
    ];

    decorators.forEach((decorator) => decorator(target, propertyKey));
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
