import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js"

const client = new Client({
    name:"test-client",
    version: "1.0.0",
})

const transport = new StdioClientTransport({
    command: "node",
    args:["mcp/server.js"]
})

await client.connect(transport);

const tools = await client.listTools();
console.log("Availble Tools:", tools.tools)

const result = await client.callTool({
    name: "search_knowledge",
    arguments: {
        query: "Project Atlas",
    },
});

console.log("Tool result:", result)

await client.close()