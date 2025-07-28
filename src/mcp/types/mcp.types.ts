import { BaseResponse } from "../../shared";

/**
 * Interface de resposta específica do serviço MCP
 */
export interface McpStatusResponse extends BaseResponse {
  capabilities?: {
    tools?: boolean;
    resources?: boolean;
    prompts?: boolean;
  };
  connectedClients?: number;
  version?: string;
}

/**
 * Configuração do servidor MCP
 */
export interface McpServerConfig {
  name: string;
  version: string;
  title: string;
  description?: string;
  instructions?: string;
  capabilities: {
    logging?: boolean;
    tools?: boolean;
    resources?: boolean;
    prompts?: boolean;
  };
  transport?: {
    type: "stdio" | "http" | "websocket";
    options?: Record<string, any>;
  };
}

/**
 * Contexto de execução do MCP
 */
export interface McpExecutionContext {
  requestId?: string;
  clientInfo?: {
    name: string;
    version: string;
  };
  session?: {
    id: string;
    startTime: Date;
  };
}
