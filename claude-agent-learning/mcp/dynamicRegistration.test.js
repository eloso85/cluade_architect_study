import assert from "node:assert/strict";
import { registerMcpTools } from "./registerMcpTools.js";

const mockMcpClient = {
    async listTools() {
        return {
            tools: [
                {
                    name: "get_server_status",
                    description: "Get server status",
                    inputSchema: {
                        type: "object",
                        properties: {}
                    }
                },
                {
                    name: "delete_project",
                    description: "Delete a project",
                    inputSchema: {
                        type: "object",
                        properties: {}
                    }
                }
            ]
        };
    }
};

const { tools, toolHandlers } = await registerMcpTools(mockMcpClient);

// Verify the authorized tool was registered.
assert.equal(tools.length, 1);
assert.equal(tools[0].name, "get_server_status");

// Verify its handler and policy.
assert.equal(
    typeof toolHandlers.get_server_status.handler,
    "function"
);

assert.equal(
    toolHandlers.get_server_status.operationType,
    "read"
);

// Verify the unauthorized tool was excluded.
assert.equal(
    Object.hasOwn(toolHandlers, "delete_project"),
    false
);

console.log("Dynamic MCP registration test passed!");