import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";

const CACHE_DIR = path.resolve("cache")

export async function saveEmbedding(chunk, metadata, embedding){
    const cacheKey = JSON.stringify({
        chunk,
        metadata
    })

    const hash = createHash("sha256")
        .update(cacheKey)
        .digest("hex")

    const filePath = path.join(CACHE_DIR, `${hash}.json`);

    await mkdir(CACHE_DIR, {recursive: true});

    await writeFile(
        filePath,
        JSON.stringify(embedding),
        "utf-8"
    );

    return filePath;

}