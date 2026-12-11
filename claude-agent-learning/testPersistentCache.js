
import { embedChunk } from "./agent/embedChunk.js";
import { saveEmbedding } from "./agent/persistentEmbeddingCache.js";

const chunk = "The project is behind schedule.";

const metadata = {
    project: "Atlas",
    status: "Behind Schedule"
};

const embedding = await embedChunk(chunk, metadata);

const filePath = await saveEmbedding(
    chunk,
    metadata,
    embedding
);

console.log("Saved embedding to:", filePath);
console.log("Dimensions:", embedding.length);
