import { cosineSimilarity } from "./agent/cosineSimilarity.js";

const vectorA = [1, 2, 3];
const vectorB = [1, 2, 3];
const vectorC = [3, 2, 1];
const vectorD = [-1, -2, -3];

console.log("A vs B:", cosineSimilarity(vectorA, vectorB));
console.log("A vs C:", cosineSimilarity(vectorA, vectorC));
console.log("A vs D:", cosineSimilarity(vectorA, vectorD));