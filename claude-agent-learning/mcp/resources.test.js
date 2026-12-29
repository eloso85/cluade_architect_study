import assert from "node:assert/strict";
import { connectMcp } from "./mcpConnection.js";

const client = await connectMcp();

try {
    const result = await client.listResources();

    assert.equal(result.resources.length, 3);

    const projects = ["atlas", "nova", "orion"];

    for (const project of projects) {
        const uri = `project://${project}`;

        const response = await client.readResource({ uri });

        assert.equal(response.contents[0].uri, uri);

        assert.match(
            response.contents[0].text,
            new RegExp(`Project: ${project}`, "i")
        );

        console.log(`${project} resource test passed!`);
    }

    // Verify unauthorized projects are rejected
    await assert.rejects(
        () => client.readResource({
            uri: "project://secret"
        }),
        /Unknown or unauthorized project/
    );

    console.log("Unauthorized resource test passed!");

} finally {
    await client.close();
}