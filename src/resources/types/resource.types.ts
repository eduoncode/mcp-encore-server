import { BaseModelAttributes, BaseCreationAttributes } from "../../shared";

/**
 * Atributos do modelo Resource
 */
export interface ResourceAttributes extends BaseModelAttributes {
  uri: string;
  name: string;
  description: string;
  mime_type: string;
  content_source_config: string;
}

export interface ResourceOutput {
  id: number;
  uri: string;
  name: string;
  description: string;
  mime_type: string;
  content_source_config: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Resposta da listagem de recursos
 */
export interface ResourcesListResponse {
  resources: ResourceOutput[];
  total: number;
  hasMore?: boolean;
}

/**
 * Resposta de um único recurso
 */
export interface ResourceResponse {
  resource: ResourceOutput;
}

/**
 * Atributos para criação de Resource
 */
export type ResourceCreationAttributes =
  BaseCreationAttributes<ResourceAttributes>;

/**
 * Filtros para busca de recursos
 */
export interface ResourceSearchFilters {
  uri?: string;
  name?: string;
  description?: string;
  mimeType?: string;
}

/**
 * Parâmetros para busca de recursos
 */
export interface ResourceSearchParams {
  query?: string;
  filters?: ResourceSearchFilters;
  page?: number;
  limit?: number;
}

/**
 * Configuração de fonte de conteúdo
 */
export interface ContentSourceConfig {
  type: "file" | "url" | "database" | "api";
  source: string;
  credentials?: Record<string, unknown>;
  refreshInterval?: number;
  cachePolicy?: "no-cache" | "cache" | "cache-first";
}
