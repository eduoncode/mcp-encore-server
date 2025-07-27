import { BaseModelAttributes, BaseCreationAttributes } from "../../shared";

/**
 * Schema de entrada para ferramentas
 */
export interface ToolInputSchema {
  type: "object";
  properties: Record<string, unknown>;
  required?: string[];
}

/**
 * Anotações para ferramentas (versão compatível com Encore)
 */
export interface ToolAnnotations {
  readOnlyHint?: boolean;
  destructiveHint?: boolean;
}

/**
 * Anotações para ferramentas (versão completa para uso interno)
 */
export interface ToolAnnotationsFull extends ToolAnnotations {
  [key: string]: unknown;
}

/**
 * Atributos do modelo Tool
 */
export interface ToolAttributes extends BaseModelAttributes {
  name: string;
  description: string;
  inputSchema: ToolInputSchema;
  implementationPath: string;
  annotations?: ToolAnnotationsFull;
}

/**
 * Output da ferramenta para APIs (compatível com Encore)
 */
export interface ToolOutput {
  id: number;
  name: string;
  description: string;
  inputSchema: ToolInputSchema;
  implementationPath: string;
  annotations?: ToolAnnotations;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Resposta de uma única ferramenta
 */
export interface ToolResponse {
  tool: ToolOutput;
}

/**
 * Resposta da listagem de ferramentas
 */
export interface ToolsListResponse {
  tools: ToolOutput[];
  total: number;
  hasMore?: boolean;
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
  result?: unknown;
  error?: string;
  executionTime?: number;
}
