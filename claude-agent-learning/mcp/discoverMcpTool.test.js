import assert from "node:assert/strict";
import { connectMcp } from "./mcpConnection.js";
import { discoverMcpTools } from "./registerMcpTools.js";

const mcpClient = await connectMcp();

try {
    const tools = await discoverMcpTools(mcpClient);

    console.dir(tools, { depth: null });

    // Verify both expected tools were discovered.
    assert.ok(tools.some(tool => tool.name === "get_server_status"));
    assert.ok(tools.some(tool => tool.name === "search_knowledge"));

    // Verify every discovered tool was converted.
    for (const tool of tools) {
        assert.ok("input_schema" in tool);
        assert.equal("inputSchema" in tool, false);
    }

    console.log("MCP discovery and conversion test passed!");

} finally {
    await mcpClient.close();
}