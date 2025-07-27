/**
 * Utilitários para padronização de respostas de API
 */

import { ToolOutput, ToolAnnotations } from "../../tools/types/tool.types";
import { ResourceOutput } from "../../resources/types/resource.types";
import { PromptOutput } from "../../prompts/types/prompt.types";

/**
 * Transforma dados do modelo Tool para ToolOutput
 */
export function transformToolToOutput(
  toolData: Record<string, unknown>
): ToolOutput {
  return {
    id: toolData.id as number,
    name: toolData.name as string,
    description: toolData.description as string,
    inputSchema: toolData.inputSchema as ToolOutput["inputSchema"],
    implementationPath: toolData.implementationPath as string,
    annotations: toolData.annotations
      ? ({
          readOnlyHint: (toolData.annotations as Record<string, unknown>)
            ?.readOnlyHint as boolean | undefined,
          destructiveHint: (toolData.annotations as Record<string, unknown>)
            ?.destructiveHint as boolean | undefined,
        } satisfies ToolAnnotations)
      : undefined,
    createdAt: toolData.createdAt as Date | undefined,
    updatedAt: toolData.updatedAt as Date | undefined,
  };
}

/**
 * Transforma dados do modelo Resource para ResourceOutput
 */
export function transformResourceToOutput(
  resourceData: Record<string, unknown>
): ResourceOutput {
  return {
    id: resourceData.id as number,
    uri: resourceData.uri as string,
    name: resourceData.name as string,
    description: resourceData.description as string,
    mime_type: resourceData.mime_type as string,
    content_source_config: resourceData.content_source_config as string,
    createdAt: resourceData.createdAt as Date | undefined,
    updatedAt: resourceData.updatedAt as Date | undefined,
  };
}

/**
 * Transforma dados do modelo Prompt para PromptOutput
 */
export function transformPromptToOutput(
  promptData: Record<string, unknown>
): PromptOutput {
  return {
    id: promptData.id as number,
    name: promptData.name as string,
    description: promptData.description as string,
    template_content: promptData.template_content as string,
    arguments_schema: promptData.arguments_schema as string,
    createdAt: promptData.createdAt as Date | undefined,
    updatedAt: promptData.updatedAt as Date | undefined,
  };
}
