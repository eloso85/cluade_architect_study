
import { getCachedEmbedding } from "./agent/embeddingCache.js";

const chunk = "The project is behind schedule.";

const metadata = {
    project: "Atlas",
    status: "Behind Schedule"
};

console.error("First request:");
const first = await getCachedEmbedding(chunk, metadata);

console.error("Second request:");
const second = await getCachedEmbedding(chunk, metadata);

console.error("Dimensions:", first.length);
console.error("Same embedding object:", first === second);
