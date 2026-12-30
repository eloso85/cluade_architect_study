import express from "express";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createMcpServer } from "./createMcpServer.js";

const app = express();
const PORT = 3000;

app.use(express.json())

// ============================================================
// MCP HTTP ENDPOINT
// ============================================================

app.post("/mcp", async (req, res) =>{
    const server = createMcpServer();
    const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined
    });
    
    res.on("close", () => {
        server.close().catch(console.error)
    })

    try {

        await server.connect(transport);
        await transport.handleRequest(req, res, req.body)

    } catch (error){
        console.error("MCP request failed", error)

        if (!res.headersSent){
            res.status(500).json({
                jsonrpc: "2.0",
                error: {
                    code: -32603,
                    message: "Internal server error"
                },
                id:null
            })
        }

    }

})

// ============================================================
// START HTTP SERVER
// ============================================================

app.listen(PORT, "127.0.0.1", () =>{
    console.log(`MCP HTTP server running at http://127.0.0.1:${PORT}/mcp`);
})