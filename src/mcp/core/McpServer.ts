import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { Transport } from "@modelcontextprotocol/sdk/shared/transport.js";
import log from "encore.dev/log";
import { McpServerConfig } from "../types/mcp.types";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { randomUUID } from "node:crypto";
import z from "zod";
import axios from "axios";

process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

export class MCPServerService {
  private server: McpServer;
  private transport: Transport;
  private isConnected: boolean = false;
  private config: McpServerConfig;
  private tool: any;

  private static instance: MCPServerService;

  private constructor(
    config: McpServerConfig = {
      name: "MCPServer",
      version: "1.0.0",
    }
  ) {
    this.config = config;

    this.server = new McpServer(
      {
        name: config.name,
        version: config.version,
      },
      {
        capabilities: {
          tools: {},
          resources: {},
          prompts: {},
        },
      }
    );

    this.tool = this.server.registerTool(
      "get_weather",
      {
        title: "Get Weather",
        description: "Gets the current weather for a specified city.",
        inputSchema: {
          city: z.string().describe("The name of the city, e.g., 'London'"),
        },
      },
      async ({ city }) => {
        try {
          const response = await axios.get(`https://wttr.in/${city}?format=j1`);
          const data = response.data;
          const weather = data.current_condition[0];
          const formatted = `Current weather in ${data.nearest_area[0].areaName[0].value}: ${weather.weatherDesc[0].value}, Temperature: ${weather.temp_C}°C, Humidity: ${weather.humidity}%.`;
          return { content: [{ type: "text", text: formatted }] };
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Unknown error";
          return {
            isError: true,
            content: [
              { type: "text", text: `Failed to get weather: ${errorMessage}` },
            ],
          };
        }
      }
    );
    this.transport = this.createTransport(config.transport);

    log.info(
      `\x1b[94mInstância do MCPServer criada: ${this.config.name} v${this.config.version}\x1b[0m`
    );
  }

  public static getInstance(config?: McpServerConfig): MCPServerService {
    if (!MCPServerService.instance) {
      MCPServerService.instance = new MCPServerService(config);
    }
    return MCPServerService.instance;
  }

  private createTransport(
    transportConfig?: McpServerConfig["transport"]
  ): Transport {
    const transportType = transportConfig?.type || "http";

    switch (transportType) {
      case "stdio":
        return new StdioServerTransport();
      case "http":
        return new StreamableHTTPServerTransport({
          sessionIdGenerator: () => randomUUID(),
          onsessioninitialized: sessionId => {
            log.info(`Sessão inicializada: ${sessionId}`);
          },
        });
      case "websocket":
        throw new Error("WebSocket transport não implementado ainda");
      default:
        return new StreamableHTTPServerTransport({
          sessionIdGenerator: () => randomUUID(),
          onsessioninitialized: sessionId => {
            log.info(`Sessão inicializada: ${sessionId}`);
          },
        });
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
    connected: boolean;
    transport: string;
  } {
    return {
      name: this.config.name,
      version: this.config.version,
      connected: this.isConnected,
      transport: this.config.transport?.type || "http",
    };
  }
}

export const mcpServerService = MCPServerService.getInstance();
