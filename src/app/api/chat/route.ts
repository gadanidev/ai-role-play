import { NextResponse } from 'next/server';
import { generateText } from 'ai';
import { getProviderConfig } from '@/lib/services/llm';
import { generateEmbedding } from '@/lib/services/embeddings';
import { searchSimilar, InteractionMemory } from '@/lib/services/vector';
import { buildPrompt } from '@/lib/services/prompt';

export async function POST(req: Request) {
  try {
    const { message, history, settings } = await req.json();

    if (!settings || !settings.provider || !settings.apiKeys[settings.provider]) {
      return NextResponse.json({ reply: "Please configure your API Key in Settings before chatting." }, { status: 400 });
    }

    // Attempt to generate embedding of the user's message to fetch similar history
    let retrievedExamples: InteractionMemory[] = [];
    try {
      const embedding = await generateEmbedding(message, settings.apiKeys);
      retrievedExamples = await searchSimilar(embedding, 3);
    } catch (err: any) {
      console.warn("Embedding generation failed, falling back to basic prompt. Error:", err.message);
      // We gracefully continue if embedding fails (eg. missing openai/mistral key for embeddings)
    }

    // Build the super prompt
    const systemInstruction = buildPrompt(settings.systemPrompt, retrievedExamples, history, message);

    // AI logic
    const llmConfig = getProviderConfig(settings.provider, settings.apiKeys[settings.provider]);
    
    // Convert short-term history to AI SDK Core Messages format
    const formattedHistory: { role: 'user'|'assistant'|'system', content: string }[] = history.slice(-6).map((msg: any) => ({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content
    }));

    // Add current user message
    formattedHistory.push({ role: 'user', content: message });

    // Ensure we aren't sending openrouter explicit mistral config wrongly, Vercel AI SDK handles provider models correctly
    // Wait, the getProviderConfig returns the instance, but what about the actual MODEL ID string?
    // We didn't define model ids correctly. Let's map provider to generic model string:
    const providerMapping: Record<string, string> = {
      'openai': 'gpt-4o-mini',
      'claude': 'claude-3-haiku-20240307',
      'openrouter': 'google/gemini-flash-1.5', // just an example model for openrouter
      'mistral': 'mistral-large-latest'
    };

    const targetModel = providerMapping[settings.provider];

    const { text } = await generateText({
      model: llmConfig(targetModel),
      system: systemInstruction,
      messages: formattedHistory,
      temperature: 0.8,
    });

    return NextResponse.json({ reply: text });

  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ reply: `Error: ${error.message}` }, { status: 500 });
  }
}
