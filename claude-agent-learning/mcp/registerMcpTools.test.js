import assert from "node:assert/strict";
import { convertMcpTool } from "./registerMcpTools.js";

const mcpTool = {
    name: "search_knowledge",
    description: "Search project documents",
    inputSchema: {
        type: "object",
        properties: {
            query: {
                type: "string"
            }
        },
        required: ["query"]
    }
};

const convertedTool = convertMcpTool(mcpTool);

// Verify the name and description are preserved.
assert.equal(convertedTool.name, mcpTool.name);
assert.equal(convertedTool.description, mcpTool.description);

// Verify the schema was converted correctly.
assert.deepEqual(convertedTool.input_schema, mcpTool.inputSchema);

// Verify the original property name is not present.
assert.equal("inputSchema" in convertedTool, false);

console.log("MCP tool conversion test passed!");