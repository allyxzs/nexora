import {
  buildBrainSystemPrompt,
  buildDeterministicBrainResponse,
  type BrainResponse,
  type DashboardSnapshot,
} from '@nexora/engine';

interface ChatCompletionPayload {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

/**
 * Answers a natural-language operational question.
 * Uses the deterministic engine as ground truth; when LLM_API_KEY is configured,
 * passes the calculated snapshot to an OpenAI-compatible model for narrative synthesis.
 */
export async function askNexoraBrain(
  question: string,
  snapshot: DashboardSnapshot
): Promise<BrainResponse> {
  const deterministic = buildDeterministicBrainResponse(question, snapshot);
  const apiKey = process.env.LLM_API_KEY?.trim();

  if (!apiKey) {
    return deterministic;
  }

  const baseUrl = (process.env.LLM_API_BASE || 'https://api.openai.com/v1').replace(
    /\/$/,
    ''
  );
  const model = process.env.LLM_MODEL || 'gpt-4o-mini';

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          { role: 'system', content: buildBrainSystemPrompt(snapshot) },
          { role: 'user', content: question },
        ],
      }),
    });

    if (!response.ok) {
      return deterministic;
    }

    const payload = (await response.json()) as ChatCompletionPayload;
    const content = payload.choices?.[0]?.message?.content?.trim();

    if (!content) {
      return deterministic;
    }

    return {
      answer: content,
      mode: 'HYBRID_LLM',
      referencedSkus: deterministic.referencedSkus,
      suggestedActions: deterministic.suggestedActions,
      generatedAt: new Date().toISOString(),
    };
  } catch {
    return deterministic;
  }
}
