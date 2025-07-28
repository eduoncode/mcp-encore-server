import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { Transport } from "@modelcontextprotocol/sdk/shared/transport.js";
import log from "encore.dev/log";
import { McpServerConfig } from "../types/mcp.types";

export class MCPServerService {
  private server: McpServer;
  private transport: Transport;
  private isConnected: boolean = false;
  private config: McpServerConfig;

  constructor(
    config: McpServerConfig = {
      name: "MCPServer",
      version: "1.0.0",
      title: "MCP Server",
      description: "MCP Server using Encore.dev",
      capabilities: {},
      instructions: "",
    }
  ) {
    this.config = config;

    const serverCapabilities = this.buildServerCapabilities(
      config.capabilities
    );

    this.server = new McpServer(
      {
        name: config.name,
        version: config.version,
      },
      {
        capabilities: serverCapabilities,
      }
    );

    this.transport = this.createTransport(config.transport);

    log.info(
      `\x1b[94mInstância do MCPServer criada: ${this.config.name} v${this.config.version}\x1b[0m`
    );
  }

  private buildServerCapabilities(
    capabilities: McpServerConfig["capabilities"]
  ) {
    const serverCapabilities: any = {};

    if (capabilities.logging) {
      serverCapabilities.logging = {};
    }

    if (capabilities.tools) {
      serverCapabilities.tools = {
        listChanged: true,
      };
    }

    if (capabilities.resources) {
      serverCapabilities.resources = {
        subscribe: true,
        listChanged: true,
      };
    }

    if (capabilities.prompts) {
      serverCapabilities.prompts = {
        listChanged: true,
      };
    }

    return serverCapabilities;
  }

  private createTransport(
    transportConfig?: McpServerConfig["transport"]
  ): Transport {
    const transportType = transportConfig?.type || "stdio";

    switch (transportType) {
      case "stdio":
        return new StdioServerTransport();
      case "http":
        // Para implementação futura de HTTP transport
        throw new Error("HTTP transport não implementado ainda");
      case "websocket":
        // Para implementação futura de WebSocket transport
        throw new Error("WebSocket transport não implementado ainda");
      default:
        return new StdioServerTransport();
    }
  }

  async connect(): Promise<void> {
    try {
      if (this.isConnected) {
        log.warn("MCPServer já está conectado");
        return;
      }

      await this.server.connect(this.transport);
      this.isConnected = true;
      log.info("\x1b[94mMCPServer conectado com sucesso\x1b[94m");
    } catch (error) {
      log.error("Erro ao conectar MCPServer:", error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      if (!this.isConnected) {
        log.warn("MCPServer não está conectado");
        return;
      }

      this.isConnected = false;
      await this.server.close();
      log.info("MCPServer desconectado");
    } catch (error) {
      log.error("Erro ao desconectar MCPServer:", error);
      throw error;
    }
  }

  /**
   * Obtém a instância do transport
   */
  getTransport(): Transport {
    return this.transport;
  }

  /**
   * Atualiza a configuração do servidor
   */
  updateConfig(newConfig: Partial<McpServerConfig>): void {
    this.config = { ...this.config, ...newConfig };
    log.info("Configuração do MCPServer atualizada");
  }

  /**
   * Obtém a instância do servidor MCP para configuração de handlers
   */
  getServer(): McpServer {
    return this.server;
  }

  isServerConnected(): boolean {
    return this.isConnected;
  }

  getServerInfo(): {
    name: string;
    version: string;
    title: string;
    description?: string;
    connected: boolean;
    capabilities: McpServerConfig["capabilities"];
    transport: string;
  } {
    return {
      name: this.config.name,
      version: this.config.version,
      title: this.config.title,
      description: this.config.description,
      connected: this.isConnected,
      capabilities: this.config.capabilities,
      transport: this.config.transport?.type || "stdio",
    };
  }
}

export const mcpServerService = new MCPServerService();
