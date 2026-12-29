import assert from "node:assert/strict";
import { connectMcp } from "./mcpConnection.js";

const client = await connectMcp();

try {
    // Discover registered prompts
    const result = await client.listPrompts();

    console.log("Available prompts:", result.prompts);

    const reportPrompt = result.prompts.find(
        prompt => prompt.name === "project_status_report"
    );

    assert.ok(reportPrompt, "Project report prompt was not discovered");

    console.log("Prompt discovery test passed!");

    // Retrieve the prompt with arguments
    const response = await client.getPrompt({
        name: "project_status_report",
        arguments: {
            projectName: "Atlas"
        }
    });

    console.dir(response.messages, { depth: null });

    assert.equal(response.messages[0].role, "user");
    assert.equal(response.messages[0].content.type, "text");

    assert.match(
        response.messages[0].content.text,
        /Project Atlas/
    );

    console.log("Prompt retrieval test passed!");

    // Verify empty project names are rejected
await assert.rejects(
    () => client.getPrompt({
        name: "project_status_report",
        arguments: {
            projectName: ""
        }
    }),
    /Invalid arguments/i
);

console.log("Empty project name rejection test passed!");

// Verify whitespace-only project names are rejected
await assert.rejects(
    () => client.getPrompt({
        name: "project_status_report",
        arguments: {
            projectName: "   "
        }
    }),
    /Invalid arguments/i
);

console.log("Whitespace rejection test passed!");

} finally {
    await client.close();
}