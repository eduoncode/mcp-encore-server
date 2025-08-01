import z from "zod";
import { MCPTextContent } from "./McpTextContext.interface";

export interface IToolBase<
  TArgs extends Record<string, unknown> = Record<string, unknown>,
> {
  name: string;
  schema: {
    title: string;
    description: string;
    inputSchema: {
      [key: string]: z.ZodTypeAny;
    };
  };
  handler: (args: TArgs) => Promise<{
    content: MCPTextContent[];
    isError?: boolean;
  }>;
}
