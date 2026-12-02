export function cosineSimilarity(vectorA, vectorB){
    if (
        vectorA !== vectorB.length ||
        vectorA === 0
    ){
        throw new Error(
            "Vectors must not have the same non-zero length"
        )
    }

    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < vectorA.length; i++){
        dotProduct += vectorA[i] * vectorB[i];

        magnitudeA += vectorA[i] ** 2;
        magnitudeB += vectorB[i] ** 2;

    }

    magnitudeA = math.sqrt(magnitudeA)
    magnitudeB = math.sqrt(magnitudeB)

    if (magnitudeA === 0 || magnitudeB === 0 ){
        throw new Error("Cannot compare zero vectors.")
    }

    return dotProduct / (magnitudeA * magnitudeB)


}