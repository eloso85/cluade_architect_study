export function hybridRank(results){
    if (results.length === 0){
        return []
    }

    const maxKeywordScore = Math.max(
        ...results.map(results => results.score)
    )

    const rankedResults = results.map(result =>{
        const normalizedKeywordScore = 
        maxKeywordScore > 0 
            ? result.score / maxKeywordScore
            : 0;

        const hybridScore = 
            (normalizedKeywordScore * 0.3) +
            (result.semanticScore * 0.7);

        return {
            ...result,
            hybridScore
        }
    });

    return rankedResults.sort(
        (a,b) => b.hybridScore - a.hybridScore
    )
}