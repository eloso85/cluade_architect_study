import { searchKnowledge } from "./tools/searchKnowledge.js";

const query = "What problems happened while moving customer information?";

console.log("\n--- First search ---");
const firstResults = await searchKnowledge(query);

console.log("\n--- Second search ---");
const secondResults = await searchKnowledge(query);

console.log("\nFirst search results:", firstResults.length);
console.log("Second search results:", secondResults.length);
