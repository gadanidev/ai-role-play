import { embed } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { createMistral } from '@ai-sdk/mistral';

/**
 * For PoC purposes, we use OpenAI's embedding model or Mistral's.
 * Since Claude/OpenRouter don't natively expose a standard simple embedding model 
 * accessible via the unified AI SDK easily out of the box, we fallback to whichever 
 * valid embedding key is provided.
 */
export async function generateEmbedding(text: string, keys: Record<string, string>): Promise<number[]> {
  let model;

  if (keys['openai']) {
    const openai = createOpenAI({ apiKey: keys['openai'] });
    model = openai.embedding('text-embedding-3-small');
  } else if (keys['mistral']) {
    const mistral = createMistral({ apiKey: keys['mistral'] });
    model = mistral.embedding('mistral-embed');
  } else {
    throw new Error("RAG Auto-learning requires an OpenAI or Mistral key for generating embeddings.");
  }

  const { embedding } = await embed({
    model,
    value: text,
  });

  return embedding;
}
