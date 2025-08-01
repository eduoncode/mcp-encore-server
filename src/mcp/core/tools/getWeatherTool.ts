import z from "zod";
import axios from "axios";

interface MCPTextContent {
  type: "text";
  text: string;
  _meta?: Record<string, unknown>;
}

export const getWeatherTool = {
  name: "get_weather",
  title: "Get Weather from a City",
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
  schema: {
    title: "Get Weather",
    description: "Gets the current weather for a specified city.",
    inputSchema: {
      city: z.string().describe("The name of the city, e.g., 'London'"),
    },
  },
  handler: async ({ city }: { city: string }) => {
    try {
      const response = await axios.get(`https://wttr.in/${city}?format=j1`);
      const data = response.data;
      const weather = data.current_condition[0];
      const formatted = `Current weather in ${data.nearest_area[0].areaName[0].value}: ${weather.weatherDesc[0].value}, Temperature: ${weather.temp_C}°C, Humidity: ${weather.humidity}%.`;
      return {
        content: [
          {
            type: "text",
            text: formatted,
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
            text: `Failed to get weather: ${errorMessage}`,
          } satisfies MCPTextContent,
        ],
      };
    }
  },
};
