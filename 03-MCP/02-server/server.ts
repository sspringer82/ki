import type {
  CallToolResult,
  GetPromptResult,
  ReadResourceResult,
} from '@modelcontextprotocol/sdk/types.js';
import * as z from 'zod/v4';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

const supportedTravelDestinations = [
  {
    city: 'Amsterdam',
    country: 'Netherlands',
    airportCode: 'AMS',
    highlight: 'Canals, museums, and compact city breaks',
  },
  {
    city: 'Barcelona',
    country: 'Spain',
    airportCode: 'BCN',
    highlight: 'Architecture, beaches, and food',
  },
  {
    city: 'Berlin',
    country: 'Germany',
    airportCode: 'BER',
    highlight: 'History, nightlife, and creative neighborhoods',
  },
  {
    city: 'Lisbon',
    country: 'Portugal',
    airportCode: 'LIS',
    highlight: 'Hillside views, tram rides, and seafood',
  },
  {
    city: 'Munich',
    country: 'Germany',
    airportCode: 'MUC',
    highlight: 'Beer gardens, day trips, and alpine access',
  },
  {
    city: 'Rome',
    country: 'Italy',
    airportCode: 'FCO',
    highlight: 'Ancient landmarks and classic city walks',
  },
] as const;

const mockWeatherByLocation = (
  location: string,
  unit: 'celsius' | 'fahrenheit',
) => {
  const normalizedLocation = location.trim();
  const normalizedKey = normalizedLocation.toLowerCase();

  const mockForecasts: Record<
    string,
    { condition: string; temperatureCelsius: number; humidity: number }
  > = {
    berlin: { condition: 'Cloudy', temperatureCelsius: 18, humidity: 63 },
    hamburg: {
      condition: 'Rain showers',
      temperatureCelsius: 16,
      humidity: 78,
    },
    london: { condition: 'Light rain', temperatureCelsius: 15, humidity: 74 },
    munich: { condition: 'Sunny', temperatureCelsius: 21, humidity: 48 },
    'new york': {
      condition: 'Partly cloudy',
      temperatureCelsius: 24,
      humidity: 56,
    },
    nyc: { condition: 'Partly cloudy', temperatureCelsius: 24, humidity: 56 },
    paris: { condition: 'Clear', temperatureCelsius: 22, humidity: 51 },
    tokyo: { condition: 'Windy', temperatureCelsius: 20, humidity: 60 },
  };

  const forecast = mockForecasts[normalizedKey] ?? {
    condition: 'Mild and dry',
    temperatureCelsius: 20,
    humidity: 55,
  };

  const temperature =
    unit === 'fahrenheit'
      ? Math.round((forecast.temperatureCelsius * 9) / 5 + 32)
      : forecast.temperatureCelsius;
  const unitLabel = unit === 'fahrenheit' ? 'F' : 'C';

  return {
    condition: forecast.condition,
    humidity: forecast.humidity,
    location: normalizedLocation,
    temperature,
    unitLabel,
  };
};

export const getServer = () => {
  // Create an MCP server with implementation details
  const server = new McpServer(
    {
      name: 'Travel MCP Server',
      version: '1.0.0',
    },
    { capabilities: { logging: {} } },
  );

  // Register a simple prompt
  server.registerPrompt(
    'travel-planning',
    {
      description: 'A Prompt to help plan a trip based on user preferences',
      argsSchema: {
        destination: z.string().describe('The destination for the trip'),
      },
    },
    async ({
      destination,
    }: {
      destination: string;
    }): Promise<GetPromptResult> => {
      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Please plan a trip to ${destination} for me.`,
            },
          },
        ],
      };
    },
  );

  // Register a tool specifically for testing resumability
  server.registerTool(
    'get-weather',
    {
      description: 'Returns weather data for a location',
      inputSchema: z.object({
        location: z.string().describe('City or region to get weather for'),
        unit: z
          .enum(['celsius', 'fahrenheit'])
          .describe('Temperature unit to use in the response')
          .default('celsius'),
      }),
    },
    async ({
      location,
      unit,
    }: {
      location: string;
      unit: 'celsius' | 'fahrenheit';
    }): Promise<CallToolResult> => {
      const forecast = mockWeatherByLocation(location, unit);

      return {
        content: [
          {
            type: 'text',
            text: [
              `Mock weather for ${forecast.location}:`,
              `${forecast.condition}, ${forecast.temperature}${forecast.unitLabel}`,
              `Humidity: ${forecast.humidity}%`,
            ].join('\n'),
          },
        ],
      };
    },
  );

  server.registerResource(
    'supported-travel-destinations',
    'https://example.com/resources/travel-destinations',
    {
      description:
        'Returns the list of travel destinations supported by this demo server',
      mimeType: 'text/plain',
    },
    async (): Promise<ReadResourceResult> => {
      return {
        contents: [
          {
            uri: 'https://example.com/resources/travel-destinations',
            text: supportedTravelDestinations
              .map(
                (destination, index) =>
                  `${index + 1}. ${destination.city}, ${destination.country} (${destination.airportCode}) - ${destination.highlight}`,
              )
              .join('\n'),
          },
        ],
      };
    },
  );

  return server;
};
