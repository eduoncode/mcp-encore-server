import axios from "axios";
import z from "zod";
import { IToolBase } from "../types/ToolBase.interface";
import { MCPTextContent } from "../types/McpTextContext.interface";

export const verifyUserAccess: IToolBase<{
  login: string;
  idActivity: string;
}> = {
  name: "verifyUserAccess",
  schema: {
    title: "Verify User Access",
    description: "Gets a user access from the 'Autorizador' System.",
    inputSchema: {
      login: z.string().describe("The login of the user, e.g., 'john_doe'"),
      idActivity: z
        .string()
        .describe("The ID of the activity, e.g., 'activity123'"),
    },
  },

  handler: async ({ login, idActivity }) => {
    try {
      const response = await axios.get(
        `envAutorizador?idActivityBPM=${idActivity}&login=${login}`,
        {
          headers: {
            "Ocp-Apim-Subscription-Key": "xxxxxxxxx",
            Authorization: "Bearer eyJ...",
          },
        }
      );
      return {
        content: [
          {
            type: "text",
            text: `User ${login} has access to activity ${idActivity}: ${JSON.stringify(response.data, null, 2) ?? "Acesso não encontrado"}`,
          } satisfies MCPTextContent,
        ],
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Failed to verify user access: ${errorMessage}`,
          } satisfies MCPTextContent,
        ],
      };
    }
  },
};
