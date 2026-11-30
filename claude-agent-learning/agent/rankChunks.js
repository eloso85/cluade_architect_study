const rankedChunks = chunks.map((chunks, index)=>{
    const content = chunks.toLowerCase();
    
    const score = queryWords.reduce((total, word)=>{
        const matches = content.match(
            new RegExp(`\\b${word}\\b`,"g")
        )
    })
    
})