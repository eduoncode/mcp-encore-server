/**
 * Tipos base para modelos Sequelize
 */

export interface BaseModelAttributes {
  id: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export type BaseCreationAttributes<T extends BaseModelAttributes> = Omit<
  T,
  "id" | "createdAt" | "updatedAt"
> & {
  id?: number;
};

export interface ModelValidationRule {
  field: string;
  required?: boolean;
  min?: number;
  max?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
}

export interface ModelMetadata {
  tableName: string;
  schema?: string;
  indexes?: Array<{
    fields: string[];
    unique?: boolean;
    name?: string;
  }>;
  validationRules?: ModelValidationRule[];
}

export type CreateOptions = {
  validate?: boolean;
  include?: any[];
  transaction?: any;
  benchmark?: boolean;
  logging?: boolean | ((sql: string, timing?: number) => void);
  raw?: boolean;
  isNewRecord?: boolean;
  ignoreDuplicates?: boolean;
  updateOnDuplicate?: string[];
  returning?: boolean | string[];
};

export type UpdateOptions = {
  where?: any;
  validate?: boolean;
  transaction?: any;
  benchmark?: boolean;
  logging?: boolean | ((sql: string, timing?: number) => void);
  paranoid?: boolean;
  silent?: boolean;
  individualHooks?: boolean;
  hooks?: boolean;
  returning?: boolean | string[];
  force?: boolean;
  limit?: number;
};
