import z from "zod";
import log from "encore.dev/log";
import { IToolBase } from "../types/ToolBase.interface";
import { MCPTextContent } from "../types/McpTextContext.interface";
import { AuthenticatedApiClient } from "../../../../auth";

const keyApim =
  process.env.KEY_APIM_AUTORIZADOR ||
  (log.debug("KEY_APIM_AUTORIZADOR is not defined in environment variables"),
  "");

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
      const client = new AuthenticatedApiClient();
      const response = await client.call({
        method: "GET",
        url: `https://api-g-d.multiplan.com.br/service/v2/activity/details?idActivityBPM=${idActivity}&login=${login}`,
        headers: {
          "Ocp-Apim-Subscription-Key": keyApim ?? "",
        },
      });

      const hasAccess =
        Array.isArray(response.data) && response.data.length > 0;
      const accessText = hasAccess
        ? `has access to activity ${idActivity}. ${JSON.stringify(response.data, null, 2)}`
        : "does not have access to activity " + idActivity + ".";

      return {
        content: [
          {
            type: "text",
            text: `User ${login} ${accessText}`,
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
