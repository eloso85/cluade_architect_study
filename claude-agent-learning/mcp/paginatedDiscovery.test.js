import assert from "node:assert/strict";
import { discoverMcpTools } from "./registerMcpTools.js";

const requests = [];

const mockMcpClient = {
    async listTools(params) {
        requests.push(params);

        if (params.cursor === undefined) {
            return {
                tools: [
                    {
                        name: "get_server_status",
                        description: "Get server status",
                        inputSchema: {
                            type: "object",
                            properties: {}
                        }
                    }
                ],
                nextCursor: "page-2"
            };
        }

        assert.equal(params.cursor, "page-2");

        return {
            tools: [
                {
                    name: "search_knowledge",
                    description: "Search documents",
                    inputSchema: {
                        type: "object",
                        properties: {
                            query: { type: "string" }
                        },
                        required: ["query"]
                    }
                }
            ]
        };
    }
};

const tools = await discoverMcpTools(mockMcpClient);

// Verify both pages were requested.
assert.deepEqual(requests, [
    {},
    { cursor: "page-2" }
]);

// Verify tools from both pages were collected.
assert.equal(tools.length, 2);
assert.equal(tools[0].name, "get_server_status");
assert.equal(tools[1].name, "search_knowledge");

console.log("Paginated MCP discovery test passed!");