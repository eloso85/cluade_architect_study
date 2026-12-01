import { searchKnowledge } from "./tools/searchKnowledge.js";
const results = await searchKnowledge(
    "Why is Project Atlas behind schedule?"
);

console.log(results)