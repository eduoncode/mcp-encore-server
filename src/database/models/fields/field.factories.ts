import { DataType, Column } from "sequelize-typescript";

/**
 * Configurações avançadas para campos string
 */
export interface StringFieldOptions {
  required?: boolean;
  unique?: boolean;
  length?: [number, number];
  defaultValue?: string;
  allowEmpty?: boolean;
  pattern?: RegExp;
  transform?: "lowercase" | "uppercase" | "trim" | "none";
  index?: boolean;
}

/**
 * Configurações para campos de texto longo
 */
export interface TextFieldOptions {
  required?: boolean;
  defaultValue?: string;
  maxLength?: number;
  allowEmpty?: boolean;
}

/**
 * Configurações para campos JSON
 */
export interface JsonFieldOptions {
  required?: boolean;
  validate?: "schema" | "object" | "any";
  defaultValue?: any;
  schema?: Record<string, any>;
}

/**
 * Configurações para campos numéricos
 */
export interface NumericFieldOptions {
  required?: boolean;
  unique?: boolean;
  defaultValue?: number;
  min?: number;
  max?: number;
  isInteger?: boolean;
  precision?: number;
  scale?: number;
}

/**
 * Configurações para campos de data
 */
export interface DateFieldOptions {
  required?: boolean;
  defaultValue?: Date | "NOW";
  allowFuture?: boolean;
  allowPast?: boolean;
  minDate?: Date;
  maxDate?: Date;
}

/**
 * Factory para criar campos string padronizados e otimizados
 */
export function createStringField(options: StringFieldOptions = {}) {
  const {
    required = false,
    unique = false,
    length = [1, 255],
    defaultValue,
    allowEmpty = !required,
    pattern,
    transform = "trim",
    index = false,
  } = options;

  return function (target: any, propertyKey: string) {
    const validation: Record<string, any> = {};

    // Validações básicas
    if (required) {
      validation.notNull = true;
      if (!allowEmpty) {
        validation.notEmpty = true;
      }
    }

    // Validação de comprimento
    validation.len = length;

    // Validação de padrão/regex
    if (pattern) {
      validation.is = pattern;
    }

    const columnOptions: any = {
      type: DataType.STRING(length[1]),
      unique,
      defaultValue,
      allowNull: !required,
      validate: validation,
    };

    // Adiciona índice se necessário
    if (index) {
      columnOptions.indexes = [{ fields: [propertyKey] }];
    }

    // Aplicar transformações
    if (transform !== "none") {
      const originalSet = columnOptions.set;
      columnOptions.set = function (value: string) {
        if (typeof value === "string") {
          switch (transform) {
            case "lowercase":
              value = value.toLowerCase();
              break;
            case "uppercase":
              value = value.toUpperCase();
              break;
            case "trim":
              value = value.trim();
              break;
          }
        }
        if (originalSet) {
          originalSet.call(this, value);
        } else {
          this.setDataValue(propertyKey, value);
        }
      };
    }

    Column(columnOptions)(target, propertyKey);
  };
}

/**
 * Factory para campos de texto longo
 */
export function createTextField(options: TextFieldOptions = {}) {
  const {
    required = false,
    defaultValue,
    maxLength,
    allowEmpty = !required,
  } = options;

  return function (target: any, propertyKey: string) {
    const validation: Record<string, any> = {};

    if (required) {
      validation.notNull = true;
      if (!allowEmpty) {
        validation.notEmpty = true;
      }
    }

    if (maxLength) {
      validation.len = [0, maxLength];
    }

    Column({
      type: DataType.TEXT,
      defaultValue,
      allowNull: !required,
      validate: validation,
    })(target, propertyKey);
  };
}

/**
 * Factory para campos JSON otimizados
 */
export function createJsonField(options: JsonFieldOptions = {}) {
  const {
    required = false,
    validate = "object",
    defaultValue = null,
    schema,
  } = options;

  return function (target: any, propertyKey: string) {
    const validation: Record<string, any> = {};

    if (required) {
      validation.notNull = true;
    }

    // Validação customizada para JSON
    validation.isValidJson = function (value: any) {
      if (value === null || value === undefined) {
        return;
      }

      if (typeof value === "string") {
        try {
          JSON.parse(value);
        } catch {
          throw new Error("Invalid JSON format");
        }
      }

      // Validação de schema se fornecida
      if (schema && validate === "schema") {
        // TODO: Implementar validação de schema
      }
    };

    Column({
      type: DataType.JSONB, // Usar JSONB para PostgreSQL, JSON para outros
      defaultValue,
      allowNull: !required,
      validate: validation,
    })(target, propertyKey);
  };
}

/**
 * Factory para campos numéricos
 */
export function createNumericField(options: NumericFieldOptions = {}) {
  const {
    required = false,
    unique = false,
    defaultValue,
    min,
    max,
    isInteger = false,
    precision,
    scale,
  } = options;

  return function (target: any, propertyKey: string) {
    const validation: Record<string, any> = {};

    if (required) {
      validation.notNull = true;
    }

    if (min !== undefined) {
      validation.min = min;
    }

    if (max !== undefined) {
      validation.max = max;
    }

    if (isInteger) {
      validation.isInt = true;
    }

    let dataType;
    if (isInteger) {
      dataType = DataType.INTEGER;
    } else if (precision && scale) {
      dataType = DataType.DECIMAL(precision, scale);
    } else {
      dataType = DataType.FLOAT;
    }

    Column({
      type: dataType,
      unique,
      defaultValue,
      allowNull: !required,
      validate: validation,
    })(target, propertyKey);
  };
}

/**
 * Factory para campos de data
 */
export function createDateField(options: DateFieldOptions = {}) {
  const {
    required = false,
    defaultValue,
    allowFuture = true,
    allowPast = true,
    minDate,
    maxDate,
  } = options;

  return function (target: any, propertyKey: string) {
    const validation: Record<string, any> = {};

    if (required) {
      validation.notNull = true;
    }

    // Validações de data
    validation.isDate = true;

    if (!allowFuture) {
      validation.isBefore = new Date().toISOString();
    }

    if (!allowPast) {
      validation.isAfter = new Date().toISOString();
    }

    if (minDate) {
      validation.isAfter = minDate.toISOString();
    }

    if (maxDate) {
      validation.isBefore = maxDate.toISOString();
    }

    const resolvedDefaultValue =
      defaultValue === "NOW" ? DataType.NOW : defaultValue;

    Column({
      type: DataType.DATE,
      defaultValue: resolvedDefaultValue,
      allowNull: !required,
      validate: validation,
    })(target, propertyKey);
  };
}

/**
 * Factory para campos de UUID
 */
export function createUuidField(
  options: {
    required?: boolean;
    unique?: boolean;
    defaultValue?: "UUIDV4" | string;
    version?: 4 | 1;
  } = {}
) {
  const {
    required = false,
    unique = true,
    defaultValue = "UUIDV4",
    version = 4,
  } = options;

  return function (target: any, propertyKey: string) {
    const validation: Record<string, any> = {};

    if (required) {
      validation.notNull = true;
    }

    validation.isUUID = version;

    const resolvedDefaultValue =
      defaultValue === "UUIDV4" ? DataType.UUIDV4 : defaultValue;

    Column({
      type: DataType.UUID,
      unique,
      defaultValue: resolvedDefaultValue,
      allowNull: !required,
      validate: validation,
    })(target, propertyKey);
  };
}
