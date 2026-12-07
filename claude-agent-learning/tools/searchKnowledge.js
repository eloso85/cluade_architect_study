import { readFile, readdir } from "node:fs/promises"
import path from "node:path"

import { chunkDocument } from "../agent/chunkDocument.js"
import { rankChunks } from "../agent/rankChunks.js"

import { embedText } from "../agent/embedText.js"
import { embedChunk } from "../agent/embedChunk.js"
import { cosineSimilarity } from "../agent/cosineSimilarity.js"

import { hybridRank } from "../agent/hybridRank.js"



const KNOWLEDGE_DIR = path.resolve('knowledge');

export async function searchKnowledge(query){
    const queryEmbedding = await embedText(query);
    const files = await readdir(KNOWLEDGE_DIR);

    const results = []

    for (const file of files) {
        if (!file.endsWith(".txt")){
            continue
        }

        const filePath = path.join(KNOWLEDGE_DIR, file);
        const content = await readFile(filePath, "utf-8");

        const project = content.match(/^Project:\s*(.+)$/mi);
        const status = content.match(/^Status:\s*(.+)$/mi);

        const metadata = {
            project: project?.[1]?.trim() ?? "Unknown",
            status: status?.[1]?.trim() ?? "Unknown"

        }

        console.log("Extracted metadata:", metadata)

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

            const chunkEmbedding = await embedChunk(
                chunk.content,
                metadata
            )

            const semanticScore = cosineSimilarity(
                queryEmbedding,
                chunkEmbedding
            )

            results.push({
                    source:file,
                    chunkIndex: chunk.index,
                    score: chunk.score,
                    semanticScore,
                    content:chunk.content
            })
            
        }
    }

    //results.sort((a,b) => b.score - a.score)
    //results.sort((a,b) => b.semanticScore - a.semanticScore)
    const rankedResults = hybridRank(results);

    return rankedResults.slice(0,5)
}