export function rankChunks(query, chunks){
    const queryWords = [
        ...new Set(
            query.toLowerCase().match(/[a-z0-9]+/g) ?? []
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

