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

        const projectMatch = query.match(/\bproject\s+([a-z0-9-]+)\b/i);

        if (projectMatch){
            const projectName = projectMatch[1].toLowerCase();

            if(file !== `project-${projectName}.txt`){
                continue
            }
        }

        const chunks = chunkDocument(content, 150);

        const rankedChunks = rankChunks(query, chunks)


        const matchingChunks = rankedChunks.filter(
            chunk => chunk.score > 0
        )

        const selectedIndexes = new Set();

        for (const chunk of matchingChunks){

            selectedIndexes.add(chunk.index);

            for (let offset = 1; offset <= 2; offset++){
                const nextIndex = chunk.index + offset;

                if (nextIndex < chunks.length){
                    selectedIndexes.add(nextIndex)
                }
            }

        }

        for (const index of selectedIndexes) {

            const chunk = rankedChunks.find(
                item => item.index === index
            )

            results.push({
                    source:file,
                    chunkIndex: chunk.index,
                    score: chunk.score,
                    content:chunk.content
            })
            
        }
    }

    results.sort((a,b) => b.score - a.score)

    return results.slice(0,5)
}