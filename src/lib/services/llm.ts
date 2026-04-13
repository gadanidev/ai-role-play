import { createOpenAI } from '@ai-sdk/openai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createMistral } from '@ai-sdk/mistral';

export type ProviderType = 'openai' | 'claude' | 'openrouter' | 'mistral';

export function getProviderConfig(provider: ProviderType, apiKey: string) {
  switch (provider) {
    case 'openai':
      return createOpenAI({
        apiKey,
      });
    case 'claude':
      return createAnthropic({
        apiKey,
      });
    case 'openrouter':
      // OpenRouter supports OpenAI-compatible endpoints
      return createOpenAI({
        baseURL: 'https://openrouter.ai/api/v1',
        apiKey,
      });
    case 'mistral':
      return createMistral({
        apiKey,
      });
    default:
      throw new Error(`Unsupported provider: ${provider}`);
  }
}
