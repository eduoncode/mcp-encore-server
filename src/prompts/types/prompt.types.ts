import { BaseCreationAttributes, BaseModelAttributes } from "../../shared";

export interface PromptAttributes extends BaseModelAttributes {
  name: string;
  description: string;
  template_content: string;
  arguments_schema: string;
}

export type PromptCreationAttributes = BaseCreationAttributes<PromptAttributes>;

export interface PromptSearchFilters {
  name: string;
  description: string;
  template_content: string;
  arguments_schema: string;
}

export interface PromptSearchParams {
  query?: string;
  filters?: PromptSearchFilters;
  page?: number;
  limit?: number;
}
