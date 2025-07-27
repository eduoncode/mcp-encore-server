import { BaseCreationAttributes, BaseModelAttributes } from "../../shared";

export interface PromptAttributes extends BaseModelAttributes {
  name: string;
  description: string;
  template_content: string;
  arguments_schema: string;
}

/**
 * Output do prompt para APIs (compatível com Encore)
 */
export interface PromptOutput {
  id: number;
  name: string;
  description: string;
  template_content: string;
  arguments_schema: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Resposta de um único prompt
 */
export interface PromptResponse {
  prompt: PromptOutput;
}

/**
 * Resposta da listagem de prompts
 */
export interface PromptsListResponse {
  prompts: PromptOutput[];
  total: number;
  hasMore?: boolean;
}

export type PromptCreationAttributes = BaseCreationAttributes<PromptAttributes>;

export interface PromptSearchFilters {
  name?: string;
  description?: string;
  template_content?: string;
  arguments_schema?: string;
}

export interface PromptSearchParams {
  query?: string;
  filters?: PromptSearchFilters;
  page?: number;
  limit?: number;
}
