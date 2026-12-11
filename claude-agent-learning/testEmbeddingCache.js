
import { getCachedEmbedding } from "./agent/embeddingCache.js";

const chunk = "The project is behind schedule.";

const metadata = {
    project: "Atlas",
    status: "Behind Schedule"
};

console.log("First request:");
const first = await getCachedEmbedding(chunk, metadata);

console.log("Second request:");
const second = await getCachedEmbedding(chunk, metadata);

console.log("Dimensions:", first.length);
console.log("Same embedding object:", first === second);
