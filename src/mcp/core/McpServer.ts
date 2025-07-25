import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import log from "encore.dev/log";

interface McpServerConfig {
  name: string;
  version: string;
  title: string;
  capabilities?: any;
  instructions?: string;
}

export class MCPServerService {
  private server: McpServer;
  private transport: StdioServerTransport;
  private isConnected: boolean = false;
  private config: McpServerConfig;

  constructor(
    config: McpServerConfig = {
      name: "MCPServer",
      version: "1.0.0",
      title: "MCP Server",
      capabilities: {},
      instructions: "",
    }
  ) {
    this.config = config;
    this.server = new McpServer(
      {
        name: config.name,
        version: config.version,
        title: config.title,
      },
      {
        capabilities: config.capabilities || {},
        instructions: config.instructions || "",
      }
    );

    this.transport = new StdioServerTransport();

    log.info(
      `Instância do MCPServer criada: ${this.config.name} v${this.config.version}`
    );
  }

  async connect(): Promise<void> {
    try {
      if (this.isConnected) {
        log.warn("MCPServer já está conectado");
        return;
      }

      await this.server.connect(this.transport);
      this.isConnected = true;
      log.info("MCPServer conectado com sucesso");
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
      if (!this.isConnected) {
        await this.server.close();
      }
      log.info("MCPServer desconectado");
    } catch (error) {
      log.error("Erro ao desconectar MCPServer:", error);
      throw error;
    }
  }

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
    connected: boolean;
  } {
    return {
      name: this.config.name,
      version: this.config.version,
      title: this.config.title,
      connected: this.isConnected,
    };
  }
}

export const mcpServerService = new MCPServerService();
