import { readFile, readdir } from "node:fs/promises"
import path from "node:path"

import { chunkDocument } from "../agent/chunkDocument.js"
import { rankChunks } from "../agent/rankChunks.js"


const KNOWLEDGE_DIR = path.resolve('knowledge');

export async function searchKnowledge(query){
    const files = await readdir(KNOWLEDGE_DIR);

    const results = []

    for (const file of files) {
        if (!file.endsWith(".txt")){
            continue
        }

        const filePath = path.join(KNOWLEDGE_DIR, file);
        const content = await readFile(filePath, "utf-8");

        const chunks = chunkDocument(content, 150);

        const rankedChunks = rankChunks(query, chunks)

        for (const chunk of rankedChunks) {
            if (chunk.score > 0) {
                results.push({
                    source:file,
                    chunkIndex: chunk.index,
                    score: chunk.score,
                    content:chunk.content
                })
            }
        }
    }

    results.sort((a,b) => b.score - a.score)

    return results.slice(0,5)
}