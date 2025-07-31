import { z } from "zod";
import { completable } from "@modelcontextprotocol/sdk/server/completable.js";

export const teamGreeting = {
  name: "team-greeting",
  schema: {
    title: "Team Greeting",
    description: "Generate a greeting for team members",
    argsSchema: {
      department: completable(z.string(), (value: string) => {
        // Department suggestions
        return ["engineering", "sales", "marketing", "support"].filter(d =>
          d.startsWith(value)
        );
      }),
      name: completable(z.string(), (value: string, context: any) => {
        // Name suggestions based on selected department
        const department = context?.arguments?.["department"];
        if (department === "engineering") {
          return ["Alice", "Bob", "Charlie"].filter(n => n.startsWith(value));
        } else if (department === "sales") {
          return ["David", "Eve", "Frank"].filter(n => n.startsWith(value));
        } else if (department === "marketing") {
          return ["Grace", "Henry", "Iris"].filter(n => n.startsWith(value));
        }
        return ["Guest"].filter(n => n.startsWith(value));
      }),
    },
  },
  handler: ({ department, name }: { department: string; name: string }) => ({
    messages: [
      {
        role: "assistant",
        content: {
          type: "text",
          text: `Hello ${name}, welcome to the ${department} team!`,
        },
      },
    ],
  }),
};
