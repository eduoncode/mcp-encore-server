import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import log from "encore.dev/log";

export const mcpServer = new McpServer(
  {
    name: "MCPServer",
    version: "1.0.0",
    title: "MCP Server",
  },
  { capabilities: {}, instructions: "" }
);

log.info("Instância do MCPServer criada e configurada.");

const transport = new StdioServerTransport();
await mcpServer.connect(transport);
