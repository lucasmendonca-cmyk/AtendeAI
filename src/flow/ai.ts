import { logger } from '../shared/logger';

export type AiProvider = 'anthropic' | 'openai';

export const AI_MODELS: Record<AiProvider, string> = { anthropic: 'claude-sonnet-4-5', openai: 'gpt-4o-mini' };
export const AI_MAX_TOKENS = 300;
export const AI_TIMEOUT_MS = 20_000;

function request(provider: AiProvider, key: string, prompt: string, input: string): { url: string; init: RequestInit } {
  if (provider === 'anthropic') {
    return {
      url: 'https://api.anthropic.com/v1/messages',
      init: {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: AI_MODELS.anthropic, max_tokens: AI_MAX_TOKENS, system: prompt,
          messages: [{ role: 'user', content: input }],
        }),
      },
    };
  }
  return {
    url: 'https://api.openai.com/v1/chat/completions',
    init: {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: AI_MODELS.openai, max_tokens: AI_MAX_TOKENS,
        messages: [{ role: 'system', content: prompt }, { role: 'user', content: input }],
      }),
    },
  };
}

function textOf(provider: AiProvider, data: any): string {
  if (provider === 'anthropic') {
    const parts = Array.isArray(data?.content) ? data.content : [];
    return parts.filter((p: any) => p?.type === 'text' && typeof p.text === 'string').map((p: any) => p.text).join('').trim();
  }
  const c = data?.choices?.[0]?.message?.content;
  return typeof c === 'string' ? c.trim() : '';
}

/** Pergunta à IA. Qualquer erro (rede, tempo, resposta inválida) devolve '' para o fluxo seguir o fallback. */
export async function callAi(provider: AiProvider, key: string, prompt: string, input: string): Promise<string> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), AI_TIMEOUT_MS);
  try {
    const { url, init } = request(provider, key, prompt, input);
    const res = await fetch(url, { ...init, signal: ctrl.signal });
    if (!res.ok) {
      logger.warn('A IA recusou o pedido', { provider, status: res.status });
      return '';
    }
    return textOf(provider, await res.json());
  } catch (e) {
    logger.warn('Falha ao chamar a IA', { provider, error: e instanceof Error ? e.name : 'erro' });
    return '';
  } finally {
    clearTimeout(timer);
  }
}
