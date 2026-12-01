import { readFile } from "node:fs/promises";
import { chunkDocument } from "./agent/chunkDocument.js";
import { rankChunks } from "./agent/rankChunks.js";

const content = await readFile(
    "./knowledge/project-atlas.txt",
    "utf-8"
);

const chunks = chunkDocument(content, 150);

const query = "Why is Project Atlas behind schedule"

const results = rankChunks(query, chunks);

for (const result of results) {
    console.log(`\nChunk ${result.index + 1}`);
    console.log(`Score ${result.score}`);
    console.log(result.content)
}