import { embedChunk } from "./embedChunk.js";

const embeddingCache = new Map();

export async function getCachedEmbedding(chunk, metadata){
    const cachkey = JSON.stringify({
        chunk,
        metadata
    });

    

    if(embeddingCache.has(cachkey)){
        console.log("Cache HIT");
        return embeddingCache.get(cachkey)
    }

    console.log("Cache MISS");

    const embedding = await embedChunk(
        chunk,
        metadata
    );

    

    embeddingCache.set(cachkey, embedding)

    

    return embedding; 

}