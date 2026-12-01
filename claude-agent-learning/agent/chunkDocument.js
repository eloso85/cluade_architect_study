
export function chunkDocument(content, chunkSize = 300) {
    const paragraphs = content.split(/\r?\n\s*\r?\n/);

    const chunks = [];
    let currentChunk = "";

    for (const paragraph of paragraphs) {
        const combined = currentChunk
            ? `${currentChunk}\n\n${paragraph}`
            : paragraph;

        if (combined.length > chunkSize && currentChunk) {
            chunks.push(currentChunk);
            currentChunk = paragraph;
        } else {
            currentChunk = combined;
        }
    }

    if (currentChunk) {
        chunks.push(currentChunk);
    }

    return chunks;
}
