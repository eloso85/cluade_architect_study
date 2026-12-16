import Anthropic from "@anthropic-ai/sdk";
// Agent
import { executeToolRequests } from "./agent/executeTools.js";
import { getReadyTasks } from "./agent/scheduler.js";
// Tools 
import { searchKnowledge } from "./tools/searchKnowledge.js"
import { getProjectStatus, getProjectOwner } from "./tools/projectTools.js";
import { getUser, findUserByName } from "./tools/userTools.js";
import {
  getPostsForUser,
  getPostCountForUser,
  validateGetPostsForUserInput,
  createPost,
  validateCreatePostInput,
} from "./tools/postTools.js";

import { createInterface } from "node:readline/promises";

//MCP
import { connectMcp } from "./mcp/mcpConnection.js";


// ============================================================
// SETUP
// ============================================================

const client = new Anthropic();

const mcpClient = await connectMcp();

// ============================================================
// TOOL DEFINITIONS
// Tell Claude which tools are available and what inputs they need.
// ============================================================

const tools = [
  {
    name: "get_project_status",
    description: "Get the current status of a project by its ID",
    input_schema: {
      type: "object",
      properties: {
        projectId: {
          type: "number",
          description: "The ID of the project",
        },
      },
      required: ["projectId"],
    },
  },
  {
    name: "get_project_owner",
    description: "Get the owner information of a project by its ID",
    input_schema: {
      type: "object",
      properties: {
        projectId: {
          type: "number",
          description: "The ID of the project",
        },
      },
      required: ["projectId"],
    },
  },
  {
    name: "get_user",
    description: "Get user information by user ID",
    input_schema: {
      type: "object",
      properties: {
        userId: {
          type: "number",
          description: "The ID of the user",
        },
      },
      required: ["userId"],
    },
  },
  {
    name: "find_user_by_name",
    description: "Find a user by their full name",
    input_schema: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description: "The full name of the user",
        },
      },
      required: ["name"],
    },
  },
  {
    name: "get_posts_for_user",
    description: "Get post belonging to a user by their user ID",
    input_schema: {
      type: "object",
      properties: {
        userId: {
          type: "number",
          description: "The ID of the user",
        },
        limit: {
          type: "number",
          description: "Maximum number of posts to return",
        },
        page: {
          type: "number",
          description: "The page number of the posts to return",
        },
      },

      required: ["userId"],
    },
  },
  {
    name: "get_post_count_for_user",
    description: "Get the total number of posts for a user by their user ID",
    input_schema: {
      type: "object",
      properties: {
        userId: {
          type: "number",
          description: "The ID of the user",
        },
      },
      required: ["userId"],
    },
  },
  {
    name: "create_post",
    description: "Create a new post for a user",
    input_schema: {
      type: "object",
      properties: {
        userId: {
          type: "number",
          description: "The ID of the user",
        },
        title: {
          type: "string",
          description: "The title of the post",
        },
        body: {
          type: "string",
          description: "The body of the post",
        },
      },
      required: ["userId", "title", "body"],
    },
  },
  {
    name: "search_knowledge",
    description: " Search local project documents for relevant information using a keyword or project name",
    input_schema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "The keyword or project name to search for"
        }
      },
      required: ["query"]
    }
  }
];

// ============================================================
// TOOL REGISTRY
// Connect Claude's tool names to our JavaScript functions.
// ============================================================

const toolHandlers = {
  get_project_status: {
    handler: getProjectStatus,
    operationType: "read",
  },
  get_project_owner: {
    handler: getProjectOwner,
    operationType: "read",
  },
  get_user: {
    handler: getUser,
    operationType: "read",
  },
  find_user_by_name: {
    handler: findUserByName,
    operationType: "read",
  },
  get_post_count_for_user: {
    handler: getPostCountForUser,
    operationType: "read",
  },
  get_posts_for_user: {
    handler: getPostsForUser,
    validator: validateGetPostsForUserInput,
    operationType: "read",
  },
  create_post: {
    handler: createPost,
    validator: validateCreatePostInput,
    operationType: "write",
    idempotent: false,
    requiresApproval: true,
  },
  search_knowledge: {
    handler: async ({query}) => {
      const result = await mcpClient.callTool({
        name: "search_knowledge",
        arguments: {query}
      });

      if(result.isError) {
        throw new Error(JSON. stringify(result.content))
      }

      return result.content

    },
    operationType: "read"
  }
  
};

// ============================================================
// CONVERSATION
// ============================================================

try {

const messages = [
  {
    role: "user",
    content:
      "Why is Project Atlas behind schedule, and what is the recovery plan?",
  },
];

// ============================================================
// AGENT LOOP
// Claude → tool request → execute tools → Claude → final answer
// ============================================================

const MAX_ITERATIONS = 10;
let iteration = 0;
let pendingApprovalRequests = [];
let pendingAssistantContent = null;


while (true) {
  iteration++;

  // Prevent the agent from looping forever.
  if (iteration > MAX_ITERATIONS) {
    console.log("Max agent iterations reached.");
    break;
  }

  console.log(`\n--- Agent iteration ${iteration} ---\n`);

  const message = await client.messages.create({
    model: "claude-sonnet-5-5",
    max_tokens: 2048,
    tools,
    messages,
  });

  console.log("Stop reason:", message.stop_reason);
  console.dir(message.content, { depth: null });

  // Claude has finished answering.
  if (message.stop_reason === "end_turn") {
    console.log(message.content[0].text);
    break;
  }

  // Claude wants our application to execute tools.
  if (message.stop_reason === "tool_use") {
    const toolRequests = message.content.filter(
      (block) => block.type === "tool_use",
    );

    const scheduledTasks = toolRequests.map(toolRequest => ({
      ...toolRequest,
      dependencies: []
    }));

    const readyTasks = getReadyTasks(
      scheduledTasks,
      new Set()
    );

    const constainsApprovalRequiredTool = toolRequests.some(
      toolRequest => 
        toolHandlers[toolRequest.name]?.requiresApproval === true
    )

    if ( constainsApprovalRequiredTool && toolRequests.length !== 1){
      throw new Error(
        "This approval workflow currently supports exactly one tool request."
      )
    }


    const toolResults = await executeToolRequests(readyTasks, toolHandlers);

    const pendingApprovals = toolResults.filter(
      (results) => results.type === "approval_required",
    );

    if (pendingApprovals.length > 0) {
      pendingApprovalRequests = pendingApprovals;

      pendingAssistantContent = message.content;

      console.log("Approval Required");
      console.dir(pendingApprovals, { depth: null });

      break;
    }

    messages.push({
      role: "assistant",
      content: message.content,
    });

    messages.push({
      role: "user",
      content: toolResults,
    });
  }
  if (message.stop_reason === "max_tokens") {
    console.log("Claude reached the maximum output token limit.");
    break;
  }
}

console.log("Pending Approval requests:", pendingApprovalRequests.length);

if (pendingApprovalRequests.length > 0) {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const request = pendingApprovalRequests[0];

  console.log("Tool:", request.tool_name);
  console.log("Arguments:", request.input);

  const decisison = await rl.question(
    "Do you approve the tool request? (yes/no)",
  );
  const approved = decisison.trim().toLowerCase() === "yes";

  rl.close();

  if (approved) {
    console.log("Request approved by human.");

    const approvedRequestIds = new Map([
      [
        request.tool_use_id,
        {
          name: request.tool_name,
          input: structuredClone(request.input),
        },
      ],
    ]);

    console.log("Approved request IDs:", approvedRequestIds);

    const approvedToolRequest = {
      id: request.tool_use_id,
      name: request.tool_name,
      input: request.input,
    };

    const approvedToolResults = await executeToolRequests(
      [approvedToolRequest],
      toolHandlers,
      approvedRequestIds
    )

    console.log("Approved tool results:", approvedToolResults)
    console.log("Remaining approvals:", approvedRequestIds);
    
    messages.push({
      role: "assistant",
      content: pendingAssistantContent
    });

    messages.push({
      role: "user",
      content: approvedToolResults
    });

    console.log("Conversation updated with approved tool results")

   

    console.log("Approved tool request:", approvedToolRequest);
  } else {
    console.log("Request not approved. No action taken.");

    const rejectedToolResult ={
      type: "tool_result",
      tool_use_id: request.tool_use_id,
      content: "Human rejected the request.",
      is_error: true
    }
    
    messages.push({
      role: "assistant",
      content: pendingAssistantContent
    });

    messages.push({
      role:"user",
      content: [rejectedToolResult]
    })

  }

  const finalResponse = await client.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 200, 
    tools,
    tool_choice: { type: "none"},
    messages
  });

  console.log("Final stop reason:", finalResponse.stop_reason);

  for (const  block of finalResponse.content){
    if (block.type === "text"){
      console.log("Claude:", block.text)
    }
  }

  console.log("Human Decision", decisison);
}
} finally {
  console.log("Closing MCP connection...");
  await mcpClient.close();
  console.log("MCP connection closed.");
}

