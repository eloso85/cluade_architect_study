import { embedText } from "./embedText.js";

export async function embedChunk(chunk, metadata){
    const contextualText = [
    `Project: ${metadata.project}`,
    `Status: ${metadata.status}`,
    chunk

].join("\n")

return embedText(contextualText)
}
