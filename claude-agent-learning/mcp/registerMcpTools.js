import { mcpToolPolicies } from "./mcpToolPolicies.js"
export function convertMcpTool(mcpTool){
    return{
        name: mcpTool.name,
        description: mcpTool.description,
        input_schema: mcpTool.inputSchema
    }
}

export async function discoverMcpTools(mcpClient){
    const tools = []
    let cursor;

    do {
        const result = await mcpClient.listTools(
            cursor === undefined ? {} : { cursor }
        );
        
        tools.push(...result.tools.map(convertMcpTool));
        
        cursor = result.nextCursor;

    } while (cursor !== undefined)
        return tools
}

export function createMcpHandler(mcpClient, toolName){
    return async function(input){
        const result = await mcpClient.callTool({
            name: toolName,
            arguments: input
        });

        if (result.isError) {
            throw new Error(JSON.stringify(result.content))
        }

        return result.content
    }
}

export async function registerMcpTools(mcpClient, existingToolNames = []) {
    const discoveredTools = await discoverMcpTools(mcpClient);

    const tools =[]
    const toolHandlers = Object.create(null);
    const registeredNames = new Set(existingToolNames);


    for (const tool of discoveredTools) {
        if (!Object.hasOwn(mcpToolPolicies, tool.name)){
            continue
        }

        if (registeredNames.has(tool.name)) {
            throw new Error(`Duplicate tool name: ${tool.name}`)
        }


        const policy = mcpToolPolicies[tool.name];
        tools.push(tool);

        toolHandlers[tool.name] = {
            ...policy,
            handler: createMcpHandler(mcpClient, tool.name)
        }

        registeredNames.add(tool.name)

    }
    return { tools, toolHandlers}
}