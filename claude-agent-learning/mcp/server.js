import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createMcpServer } from "./createMcpServer.js";

const server = createMcpServer();

const transport = new StdioServerTransport();

await server.connect(transport);