import { NextResponse } from 'next/server';
import { generateEmbedding } from '@/lib/services/embeddings';
import { storeInteraction } from '@/lib/services/vector';

export async function POST(req: Request) {
  try {
    const { userInput, assistantReply, settings } = await req.json();

    if (!userInput || !assistantReply || !settings || !settings.apiKeys) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    try {
      const embedding = await generateEmbedding(userInput, settings.apiKeys);
      await storeInteraction({ user_input: userInput, assistant_reply: assistantReply }, embedding);
    } catch (e: any) {
      console.warn("Learning loop skipped:", e.message);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("API Learn Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
