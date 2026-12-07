import { cosineSimilarity } from "./agent/cosineSimilarity.js";
import { embedChunk } from "./agent/embedChunk.js";
import { embedText } from "./agent/embedText.js";

const query = "Why is Project Atlas behind schedule"

const chunk = `The development team discovered inconsistent
customer records during database migration,
causing additional delays.`;

const metadata = {
    projecct: "Atlas",
    status: "Behind Schedule"
};

const queryEmbedding = await embedText(query);

const chunkEmbedding = await embedChunk(chunk, metadata);

const similarty = cosineSimilarity(
    queryEmbedding,
    chunkEmbedding
);

console.log("Embedding dimensions:", chunkEmbedding.length);
console.log("Similarity:", similarty.toFixed(4))
