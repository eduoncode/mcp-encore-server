// Exportações centralizadas do sistema de modelos modernizado
export { ModelRegistry } from "./ModelRegistry";
export { AutoRegister, JsonField } from "./decorators";
export { BaseModel } from "./BaseModel";
export {
  createStringField,
  createTextField,
  createJsonField,
  type StringFieldOptions,
  type JsonFieldOptions,
} from "./fieldFactories";

// Re-exportações úteis do Sequelize
export {
  Table,
  Column,
  AllowNull,
  DataType,
  PrimaryKey,
  AutoIncrement,
  CreatedAt,
  UpdatedAt,
  Model,
} from "sequelize-typescript";
