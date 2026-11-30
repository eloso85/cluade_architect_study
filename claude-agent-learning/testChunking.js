import { readFile } from "node:fs/promises"
import { chunkDocumnet } from "./agent/chunkDocument.js"

const content = await readFile(
    "./knowledge/project-atlas.txt",
    "utf-8"
);

const chunks = chunkDocumnet(content, 150);
console.log("Total chunks:", chunks.length)

chunks.forEach((chunk, index)=>{
    console.log(`\n-- Chunk ${index + 1} ---`);
    console.log(chunk)
})