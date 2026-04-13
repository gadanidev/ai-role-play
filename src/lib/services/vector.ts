import { create, insert, search, Orama } from '@orama/orama';
import fs from 'fs';
import path from 'path';

// Schema for conversational memory
export type InteractionMemory = {
  user_input: string;
  assistant_reply: string;
};

// Global singleton to reuse DB across API requests in development mode
let dbInstance: any = null;
let rawRecords: any[] = [];
const DB_PATH = path.join(process.cwd(), 'orama-memory.json');

async function getDb() {
  if (dbInstance) return dbInstance;

  // Initialize DB
  dbInstance = await create({
    schema: {
      user_input: 'string',
      assistant_reply: 'string',
      embedding: 'vector[1536]', // text-embedding-3-small length. Note: Mistral is 1024, so if both are mixed this could fail. For PoC we enforce schema flexibility or use 1536 as max/dummy if not used. Actually Orama vector size must match. We'll set 1536.
    }
  });

  // Attempt to load from disk
  if (fs.existsSync(DB_PATH)) {
    try {
      const data = fs.readFileSync(DB_PATH, 'utf-8');
      const parsed = JSON.parse(data);
      rawRecords = parsed;
      if (rawRecords.length > 0) {
        for (const record of rawRecords) {
          await insert(dbInstance, record);
        }
      }
    } catch(e) {
      console.warn("Failed to load memory file", e);
    }
  }

  return dbInstance;
}

export async function storeInteraction(memory: InteractionMemory, embedding: number[]) {
  const db = await getDb();
  
  // Orama requires vectors to match the schema dimension EXACTLY. 
  // If we used mistral (1024) instead of openai (1536), we'd optionally pad or truncate for this pure JS DB.
  // Pad with zeros if shorter:
  const paddedEmbedding = Array(1536).fill(0);
  for(let i=0; i<Math.min(embedding.length, 1536); i++) {
    paddedEmbedding[i] = embedding[i];
  }

  const record = {
    ...memory,
    embedding: paddedEmbedding
  };

  await insert(db, record);

  // Sync to disk (Background)
  rawRecords.push(record);
  fs.writeFileSync(DB_PATH, JSON.stringify(rawRecords, null, 2));
}

export async function searchSimilar(embedding: number[], topK: number = 3): Promise<InteractionMemory[]> {
  const db = await getDb();

  const paddedEmbedding = Array(1536).fill(0);
  for(let i=0; i<Math.min(embedding.length, 1536); i++) {
    paddedEmbedding[i] = embedding[i];
  }

  const results = await search(db, {
    mode: 'vector',
    vector: {
      value: paddedEmbedding,
      property: 'embedding',
    },
    limit: topK,
    similarity: 0.70 // only reasonably similar
  });

  return results.hits.map(h => ({
    user_input: h.document.user_input as string,
    assistant_reply: h.document.assistant_reply as string,
  }));
}
