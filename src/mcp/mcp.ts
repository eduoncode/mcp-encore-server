import log from "encore.dev/log";
import { mcpServerService } from "./core/McpServer";

mcpServerService.connect().catch((error) => {
  log.error("Falha na conexão inicial do MCPServer:", error);
});

export const mcpServer = mcpServerService.getServer();
