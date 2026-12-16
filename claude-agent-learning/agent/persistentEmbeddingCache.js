import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";

import { embedChunk } from "./embedChunk.js";

const CACHE_DIR = path.resolve("cache")

function getCacheFilePath(chunk, metadata){
    const cacheKey = JSON.stringify({chunk, metadata})

    const hash = createHash("sha256")
        .update(cacheKey)
        .digest("hex")

        return path.join(CACHE_DIR, `${hash}.json`)
}

export async function saveEmbedding(chunk, metadata, embedding){
   const filePath = getCacheFilePath(chunk, metadata)

    await mkdir(CACHE_DIR, {recursive: true});

    await writeFile(
        filePath,
        JSON.stringify(embedding),
        "utf-8"
    );

    return filePath;

}

export async function loadEmbedding(filePath) {
    const data = await readFile(filePath, "utf-8");
    return JSON.parse(data)
}

export async function fileExists(filePath) {
    try {
        await readFile(filePath);
        return true
    } catch (error) {
        if (error.code === "ENOENT") {
            return false
        }
        throw error
    }
}

export async function getPersistentEmbedding(chunk, metadata) {
    const filePath = getCacheFilePath(chunk, metadata)

    if (await fileExists(filePath)){
        console.error("Disk Cache HIT");
        return loadEmbedding(filePath)
    }

    console.error("Disk Cache MISS");

    const embeddig = await embedChunk(chunk, metadata);

    await saveEmbedding(chunk, metadata, embeddig);

    return embeddig;

}