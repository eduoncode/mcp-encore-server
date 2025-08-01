import axios from "axios";
import z from "zod";
import { IToolBase } from "../types/ToolBase.interface";
import { MCPTextContent } from "../types/McpTextContext.interface";

export const getWeatherTool: IToolBase<{ city: string }> = {
  name: "getWeatherTool",
  schema: {
    title: "Get Weather",
    description: "Gets the current weather for a specified city.",
    inputSchema: {
      city: z.string().describe("The name of the city, e.g., 'London'"),
    },
  },

  handler: async ({ city }) => {
    try {
      city = "Sao_Paulo";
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
