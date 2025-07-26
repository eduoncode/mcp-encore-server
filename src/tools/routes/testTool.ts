import { api } from "encore.dev/api";
import { toolsRepository } from "../core/ToolRepository";
import log from "encore.dev/log";

interface TestToolResponse {
  success: boolean;
  message: string;
  error?: any;
}

export const testCreateTool = api(
  { expose: true, method: "POST", path: "/tools/test" },
  async (): Promise<TestToolResponse> => {
    log.info("Testando criação de ferramenta...");

    try {
      const testToolData = {
        name: "TestTool",
        description: "Ferramenta de teste para validar a criação",
        inputSchema: {
          type: "object" as const,
          properties: {
            message: {
              type: "string",
              description: "Mensagem de teste",
            },
          },
          required: ["message"],
        },
        implementationPath: "/test/tool/path",
        annotations: {
          readOnlyHint: true,
          destructiveHint: false,
        },
      };

      log.info("Dados do teste:", JSON.stringify(testToolData, null, 2));

      const tool = await toolsRepository.createTool(testToolData);

      return {
        success: true,
        message: `Ferramenta criada com sucesso: ${tool.name} (ID: ${tool.id})`,
      };
    } catch (error: any) {
      log.error("Erro no teste de criação:", error);

      return {
        success: false,
        message: "Falha ao criar ferramenta de teste",
        error: {
          name: error.name,
          message: error.message,
          errors:
            error.errors?.map((e: any) => ({
              field: e.path,
              message: e.message,
              value: e.value,
              validatorKey: e.validatorKey,
            })) || [],
        },
      };
    }
  }
);
