import { getPersistentEmbedding } from "./agent/persistentEmbeddingCache.js";

const chunk = "Project Atlas has a new database migration issue.";

const metadata = {
    project: "Atlas",
    status: "Behind Schedule"
};

const embedding = await getPersistentEmbedding(chunk, metadata);

console.log("Dimensions:", embedding.length);