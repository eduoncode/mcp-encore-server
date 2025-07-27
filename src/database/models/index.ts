// Modelos base
export * from "./base/BaseModel";

// Decorators
export * from "./decorators/registry.decorators";
export * from "./decorators/field.decorators";

// Field factories (com prefixo para evitar conflitos)
export {
  createStringField,
  createTextField,
  createJsonField,
  createNumericField,
  createDateField,
  createUuidField,
  type StringFieldOptions as FactoryStringFieldOptions,
  type TextFieldOptions,
  type JsonFieldOptions as FactoryJsonFieldOptions,
  type NumericFieldOptions,
  type DateFieldOptions,
} from "./fields/field.factories";
