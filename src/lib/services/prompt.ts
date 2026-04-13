import { InteractionMemory } from './vector';

export function buildPrompt(
  systemPrompt: string, 
  examples: InteractionMemory[], 
  chatHistory: {role: string, content: string}[],
  currentInput: string
): string {

  let examplesText = "";
  if (examples && examples.length > 0) {
    examplesText = examples.map((ex, i) => `\nExample ${i+1}:\nUser: ${ex.user_input}\nAssistant: ${ex.assistant_reply}`).join("\n");
  }

  let finalPrompt = `
SYSTEM INSTRUCTIONS:
${systemPrompt}

REINFORCEMENT:
Stay in character. Be natural, human-like, and conversational. Never break character. Apply instructions perfectly.

`;

  if (examplesText) {
    finalPrompt += `
PAST RELEVANT EXAMPLES (Style Reference):
These are previous interactions you've had in the same personality. Use them strictly as a REFERENCE for the writing style, tone and past knowledge. Do not treat them as the current question.
${examplesText}
`;
  }

  finalPrompt += `

CURRENT CONVERSATION HISTORY (Most recent context):
You continue the following short-term memory conversation realistically based on your personality:
`;

  return finalPrompt;
}
