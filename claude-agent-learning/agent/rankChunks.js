const STOP_WORDS = new Set([
    "a", "an", "the", "is", "are",
    "was", "were", "why", "what",
    "how", "and", "or", "to",
    "of", "in", "on", "for"
]);

export function rankChunks(query, chunks){
    const queryWords = [
        ...new Set(
            (query.toLowerCase().match(/[a-z0-9]+/g) ?? [])
                .filter(word => !STOP_WORDS.has(word))
        )
    ]

   

    const rankedChunks = chunks.map((chunk, index)=>{
    const content = chunk.toLowerCase();
    
    const score = queryWords.reduce((total, word)=>{
        const matches = content.match(
            new RegExp(`\\b${word}\\b`,"g")
        )

        return total + (matches?.length ?? 0)

    },0)

    return {
        index,
        content: chunk,
        score
    };

    
    
});

return rankedChunks.sort((a,b) => b.score - a.score);

}

 