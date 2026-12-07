import { embedText } from "./agent/embedText.js";
import { cosineSimilarity } from "./agent/cosineSimilarity.js";

const query = "Why is Project Atlas behind schedule?"


const documents = [
    `Project: Atlas
Status: Behind Schedule
The authentication API integration took longer than expected.`,

    `Project: Atlas
Status: Behind Schedule
The development team discovered inconsistent customer records
during database migration, causing additional delays.`,

    `Project: Orion
Status: On Track
An analytics dashboard that is progressing on schedule.`,

    `The team is planning a company holiday party next month.`
];


const queryEmbedding = await embedText(query);

const results = [];

for (const document of documents) {
    const documentEmbedding = await embedText(document);

    const similarty = cosineSimilarity(
        queryEmbedding,
        documentEmbedding
    );

    results.push({
        document,
        similarty
    })
}

results.sort((a,b)=> b.similarty - a.similarty);

for (const result of results) {
    console.log(
        `Similarity: ${result.similarty.toFixed(4)}`
    )
    console.log(result.document)
    console.log(); 
}