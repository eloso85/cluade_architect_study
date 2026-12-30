import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

// ============================================================
// CLIENT SETUP
// ============================================================

const client = new Client({
    name: "mcp-http-test-client",
    version: "1.0.0"
});

const transport = new StreamableHTTPClientTransport(
    new URL("http://127.0.0.1:3000/mcp")
);

// ============================================================
// HTTP CONNECTION TEST
// ============================================================

try {
    await client.connect(transport);

    console.log("Connected to MCP HTTP server!");

    const result = await client.listTools();

    console.log("Available tools:", result.tools);

    assert.ok(
        result.tools.some(tool => tool.name === "search_knowledge")
    );

    assert.ok(
        result.tools.some(tool => tool.name === "get_server_status")
    );

    console.log("HTTP tool discovery test passed!");

    // ============================================================
// HTTP TOOL EXECUTION TEST
// ============================================================

const statusResult = await client.callTool({
    name: "get_server_status",
    arguments: {}
});

// ============================================================
// HTTP KNOWLEDGE SEARCH TEST
// ============================================================

const searchResult = await client.callTool({
    name: "search_knowledge",
    arguments: {
        query: "Why is Project Atlas behind schedule?"
    }
});

assert.notEqual(searchResult.isError, true);
assert.equal(searchResult.content[0].type, "text");

const documents = JSON.parse(searchResult.content[0].text);

assert.ok(Array.isArray(documents));
assert.ok(documents.length > 0);

assert.ok(
    documents.some(document =>
        document.source === "project-atlas.txt"
    )
);

console.log("Retrieved chunks:", documents.length);
console.log("HTTP knowledge search test passed!");

console.log("Server status:", statusResult.content);

assert.notEqual(statusResult.isError, true);
assert.equal(statusResult.content[0].type, "text");
assert.match(statusResult.content[0].text, /MCP server/i);

console.log("HTTP tool execution test passed!");


// ============================================================
// HTTP RESOURCE TEST
// ============================================================

const resourceResult = await client.readResource({
    uri: "project://atlas"
});

assert.equal(resourceResult.contents[0].uri, "project://atlas");

assert.match(
    resourceResult.contents[0].text,
    /Project: Atlas/
);

console.log("HTTP resource test passed!");

// ============================================================
// HTTP PROMPT TEST
// ============================================================

const promptResult = await client.getPrompt({
    name: "project_status_report",
    arguments: {
        projectName: "Atlas"
    }
});

assert.equal(promptResult.messages[0].role, "user");

assert.match(
    promptResult.messages[0].content.text,
    /Project Atlas/
);

console.log("HTTP prompt test passed!");

} finally {
    await client.close();
}

