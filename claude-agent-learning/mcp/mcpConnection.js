import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

export async function connectMcp(){
    const client = new Client({
        name: "claude-agent-client",
        version: "1.0.0"
    });

    const transportType = process.env.MCP_TRANSPORT ?? "stdio"

    let transport;

    if (transportType === "stdio"){
        transport = new StdioClientTransport({
            command: "node",
            args: ["mcp/server.js"]
        })
    } else if (transportType === "http") {
        const url = process.env.MCP_HTTP_URL;
        
        if (!url){
            throw new Error("MCP_HTTP_URL is required for HTTP transport")
        }

        transport = new StreamableHTTPClientTransport(
            new URL(url)
        )
    } else {
        throw new Error(`Unsupported MCP transport: ${transportType}`)
    }

    console.log("MCP transport:", transportType)

    await client.connect(transport)

    return client
}