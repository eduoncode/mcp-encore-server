import { BaseModelAttributes, BaseCreationAttributes } from "../../shared";

/**
 * Schema de entrada para ferramentas
 */
export interface ToolInputSchema {
  type: "object";
  properties: Record<string, any>;
  required?: string[];
}

/**
 * Anotações para ferramentas
 */
export interface ToolAnnotations {
  readOnlyHint?: boolean;
  destructiveHint?: boolean;
  [key: string]: any;
}

/**
 * Atributos do modelo Tool
 */
export interface ToolAttributes extends BaseModelAttributes {
  name: string;
  description: string;
  inputSchema: ToolInputSchema;
  implementationPath: string;
  annotations?: ToolAnnotations;
}

/**
 * Atributos para criação de Tool
 */
export type ToolCreationAttributes = BaseCreationAttributes<ToolAttributes>;

/**
 * Filtros para busca de ferramentas
 */
export interface ToolSearchFilters {
  name?: string;
  description?: string;
  readOnly?: boolean;
  destructive?: boolean;
  implementationPath?: string;
}

/**
 * Parâmetros para busca paginada de ferramentas
 */
export interface ToolSearchParams {
  query?: string;
  filters?: ToolSearchFilters;
  page?: number;
  limit?: number;
}

/**
 * Resultado de teste de ferramenta
 */
export interface ToolTestResult {
  success: boolean;
  result?: any;
  error?: string;
  executionTime?: number;
}
