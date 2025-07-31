import fs from "fs/promises";
import path from "path";
// import { z } from "zod";
// interface MCPTextContent {
//   type: "text";
//   text: string;
//   _meta?: Record<string, unknown>;
// }

export const readmeResource = {
  name: "project_readme",
  uri: "readme://project/README.md",
  // O schema para recursos deve usar ResourceTemplate ou definir diretamente
  // a estrutura de metadados para listagem de recursos.
  // Para o método `registerResource`, o segundo argumento é um ResourceTemplate
  // ou uma URI literal, e o terceiro são os metadados.
  // O handler é o quarto argumento.
  // Adaptando para o padrão que você está usando para tools (name, schema, handler),
  // onde 'schema' representa os metadados e inputSchema (se houver).
  schema: {
    // Este 'schema' aqui representa os metadados do recurso (Resource)
    title: "Project README",
    description: "Retorna o conteúdo do README.md do projeto.",
    // Para recursos, o inputSchema geralmente não é usado para leitura simples como este.
    // Se este recurso pudesse ser parametrizado (ex: readme://{version}),
    // você definiria um 'uriTemplate' e o handler receberia os parâmetros.
  },
  handler: async () => {
    try {
      const readmePath = path.join(process.cwd(), "README.md");
      const content = await fs.readFile(readmePath, "utf-8");
      return {
        contents: [
          {
            type: "text",
            text: content,
            uri: "readme://project/README.md",
            blob: undefined, // garantir que blob seja definido se o schema exigir
          },
        ],
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      return {
        isError: true,
        contents: [
          {
            type: "text",
            text: `Falha ao ler README.md: ${errorMessage}`,
            uri: "readme://project/README.md",
            blob: undefined, // garantir que blob seja definido se o schema exigir
          },
        ],
      };
    }
  },
};
