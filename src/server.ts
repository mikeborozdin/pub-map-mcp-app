import { McpServer } from "skybridge/server";
import { z } from "zod";

try {
  process.loadEnvFile();
} catch {
  // No .env file present — e.g. in production, where secrets are injected
  // as real environment variables instead.
}

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

const server = new McpServer(
  {
    name: "pub-map-mcp-app",
    version: "0.0.1",
  },
  { capabilities: {} },
)
  .registerTool(
    {
      name: "map-pubs",
      description:
        "Show pubs on the map. Do not list, describe, or repeat the place names in your reply — the map view already displays them to the user. Reply with at most one short confirmation sentence.",
      inputSchema: {
        pubs: z
          .array(z.string())
          .min(1)
          .max(20)
          .describe(
            "Pub names, addresses, or landmarks to plot on a map, e.g. ['Black Bull', 'Black Horse'].",
          ),
      },
      annotations: {
        title: "Map pubs",
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
      _meta: {
        "openai/toolInvocation/invoking": "Placing pubs on the map…",
        "openai/toolInvocation/invoked": "Map ready.",
      },
      view: {
        component: "map-pubs",
        description: "Pubs shown on a map",
        csp: {
          resourceDomains: [
            "https://maps.googleapis.com",
            "https://maps.gstatic.com",
            "https://fonts.googleapis.com",
            "https://fonts.gstatic.com",
            "https://lh3.googleusercontent.com",
            "https://places.googleapis.com",
          ],
          connectDomains: [
            "https://maps.googleapis.com",
            "https://maps.gstatic.com",
            "https://places.googleapis.com",
          ],
        },
      },
    },
    async ({ pubs }) => {
      console.log("pubs", pubs);

      if (!GOOGLE_MAPS_API_KEY) {
        return {
          structuredContent: { places: [] },
          content: [
            {
              type: "text",
              text: "Google Maps API key is not configured (set GOOGLE_MAPS_API_KEY).",
            },
          ],
          isError: true,
        };
      }

      return {
        structuredContent: { pubs },
        _meta: { googleMapsApiKey: GOOGLE_MAPS_API_KEY },
        content: [
          {
            type: "text",
            text: "Map displayed.",
          },
        ],
        isError: false,
      };
    },
  );

export default await server.run();

export type AppType = typeof server;
