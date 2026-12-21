import assert from "node:assert/strict";
import { connectMcp } from "./mcpConnection.js";
import { createMcpHandler } from "./registerMcpTools.js";

const mcpClient = await connectMcp();

try {
    const statusHandler = createMcpHandler(
        mcpClient,
        "get_server_status"
    );

    const searchHandler = createMcpHandler(
        mcpClient,
        "search_knowledge"
    );

    // Execute the generated handlers.
    const statusResult = await statusHandler({});

    const searchResult = await searchHandler({
        query: "Project Atlas"
    });

    // Verify both handlers returned content.
    assert.ok(Array.isArray(statusResult));
    assert.ok(statusResult.length > 0);

    assert.ok(Array.isArray(searchResult));
    assert.ok(searchResult.length > 0);

    console.dir(statusResult, { depth: null });
    console.dir(searchResult, { depth: null });

    console.log("MCP handler execution test passed!");

} finally {
    await mcpClient.close();
}