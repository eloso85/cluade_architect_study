import { embedText } from "./agent/embedText.js";

const text = "Project Atlas is behind schedule"

const embedding = await embedText(text)

console.log("Embedding dimensions:", embedding.length);
console.log("First 10 values:", embedding.slice(0,10))