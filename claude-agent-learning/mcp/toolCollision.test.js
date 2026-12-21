import assert from "node:assert/strict";
import { registerMcpTools } from "./registerMcpTools.js";

const mockMcpClient = {
    async listTools() {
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

// Simulate a tool that is already registered locally.
const existingToolNames = ["search_knowledge"];

// Verify registration rejects the duplicate name.
await assert.rejects(
    () => registerMcpTools(mockMcpClient, existingToolNames),
    /Duplicate tool name: search_knowledge/
);

console.log("MCP tool collision test passed!");