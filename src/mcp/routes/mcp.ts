import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { randomUUID } from "crypto";
import { api } from "encore.dev/api";
import log from "encore.dev/log";
import { mcpServerService } from "../core/McpServer";
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js";
import { IncomingMessage, ServerResponse } from "http";

const transports: { [sessionId: string]: StreamableHTTPServerTransport } = {};

function getRequestBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", chunk => {
      data += chunk;
    });
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

const handleSessionRequest = async (
  req: IncomingMessage,
  res: ServerResponse
) => {
  const sessionId = req.headers["mcp-session-id"] as string | undefined;
  if (!sessionId || !transports[sessionId]) {
    res.statusCode = 400;
    res.end("Invalid or missing session ID");
    return;
  }
  const transport = transports[sessionId];
  await transport.handleRequest(req, res);
};

export const McpServer = api.raw(
  {
    expose: true,
    method: ["POST", "GET", "DELETE"],
    path: "/mcp",
  },
  async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    try {
      const sessionId = req.headers["mcp-session-id"] as string | undefined;
      let transport: StreamableHTTPServerTransport;

      if (req.method === "POST") {
        const body = await getRequestBody(req);
        if (sessionId && transports[sessionId]) {
          transport = transports[sessionId];
        } else if (!sessionId && isInitializeRequest(body)) {
          transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: () => randomUUID(),
            onsessioninitialized: sessionId => {
              transports[sessionId] = transport;
            },
          });
          transport.onclose = () => {
            if (transport.sessionId) {
              delete transports[transport.sessionId];
            }
          };
          // Conecta o transporte à instância única do MCPServer
          await mcpServerService.getServer().connect(transport);
        } else {
          res.statusCode = 400;
          res.end(
            JSON.stringify({
              jsonrpc: "2.0",
              error: {
                code: -32000,
                message: "Bad Request: No valid session ID provided",
              },
              id: null,
            })
          );
          return;
        }
        await transport.handleRequest(req, res, body);
      } else if (req.method === "GET" || req.method === "DELETE") {
        await handleSessionRequest(req, res);
      }
    } catch (error) {
      log.error("Erro ao processar requisição MCP:", error);
    }
  }
);
