import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { z } from "zod";
import { searchKnowledge } from "../tools/searchKnowledge.js";


//creates the mcp server
const server = new McpServer({
    name: "claude-agent-learning",
    version: "1.0.0",
});

//register tool 1

server.registerTool(
"get_server_status",
    {
        description: "Returns the current status of the MCP server.",
    },

    async ()=>{
        return {
            content: [
                {
                    type: "text",
                    text: "MCP server is runnin!"
                }
            ]
        }
    }
)

//register tool 2

server.registerTool(
    "search_knowledge",
    {
        description: "Searches project documents for relevant information",
        inputSchema: {
            query: z.string(),
        },
    },
    async ({query}) => {
        const results = await searchKnowledge(query);

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(results)
                }
            ]
        }
    }
)

const transport = new StdioServerTransport();

await server.connect(transport)