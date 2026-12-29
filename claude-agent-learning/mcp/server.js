import { 
    McpServer,
    ResourceTemplate

} from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { z } from "zod";
import { searchKnowledge } from "../tools/searchKnowledge.js";

import { readFile } from "node:fs/promises";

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

// ============================================================
// MCP RESOURCES
// ============================================================

const allowedProjects = new Set([
    "atlas",
    "nova",
    "orion"
])

server.registerResource(
    "project-document",
    new ResourceTemplate("project://{projectName}",{
        list: async ()=>({
            resources: [...allowedProjects].map(projectName =>({
                name: projectName,
                uri: `project://${projectName}`,
                mimeType: "text/plain"
            }))
        })
    }),
    {
        description: "Complete Project Atlas Documentation",
        mimeType: "text/plain"
    },
    async (uri, {projectName})=>{

        if(!allowedProjects.has(projectName)){
            throw new Error("Unknown or unauthorized project");
        }

        const content = await readFile(
            new URL(
                `../knowledge/project-${projectName}.txt`, 
                import.meta.url
            ),
            "utf-8"
        );
        return {
            contents:[
                {
                    uri: uri.href,
                    mimeType: "text/plain",
                    text: content
                }
            ]
        }
    }
)

// ============================================================
// MCP PROMPTS
// ============================================================

server.registerPrompt(
    "project_status_report",
    {
        description: "Generate a standardized project status report",
        argsSchema: {
            projectName: z.string().trim().min(1)
        }
    },
    async ({projectName}) =>{
        return {
            messages: [
                {
                    role: "user",
                    content: {
                        type: "text",
                        text: `Generate a status report for Project ${projectName}.
                        
                        Use the available project knowledge base.

Include the following sections:
- Project name
- Current status
- Project owner
- Known blockers
- Recovery plan
- Missing information

Do not invent information that is unavailable.`
                    }
                }
            ]
        }
    }
)

const transport = new StdioServerTransport();

await server.connect(transport)