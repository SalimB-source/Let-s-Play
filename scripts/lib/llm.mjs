// Accès aux modèles de langage — `npm run news:translate`.
//
// Ce module ne rédige plus d'articles (le robot actus a été supprimé) : il ne
// sert qu'à la traduction FR → EN / AR du stock d'articles, via
// `scripts/lib/translate.mjs`. La clé est lue dans l'environnement
// (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `MISTRAL_API_KEY` ou `GEMINI_API_KEY`
// — une seule suffit, `NEWS_LLM_PROVIDER` / `NEWS_LLM_MODEL` pour affiner).

const PROVIDERS = {
  anthropic: {
    env: ['ANTHROPIC_API_KEY'],
    defaultModel: 'claude-sonnet-4-5',
    endpoint: 'https://api.anthropic.com/v1/messages',
  },
  openai: {
    env: ['OPENAI_API_KEY'],
    defaultModel: 'gpt-4o-mini',
    endpoint: 'https://api.openai.com/v1/chat/completions',
  },
  mistral: {
    env: ['MISTRAL_API_KEY'],
    defaultModel: 'mistral-small-latest',
    endpoint: 'https://api.mistral.ai/v1/chat/completions',
  },
  gemini: {
    env: ['GEMINI_API_KEY', 'GOOGLE_API_KEY'],
    defaultModel: 'gemini-2.0-flash',
  },
};

// Détecte le fournisseur : NEWS_LLM_PROVIDER sinon la première clé présente.
export function detectLlm(env = process.env) {
  const requested = env.NEWS_LLM_PROVIDER?.trim().toLowerCase();
  const candidates = requested && PROVIDERS[requested] ? [requested] : Object.keys(PROVIDERS);
  for (const name of candidates) {
    const provider = PROVIDERS[name];
    const keyEnv = provider.env.find((variable) => env[variable]?.trim());
    if (keyEnv) {
      return {
        provider: name,
        key: env[keyEnv].trim(),
        model: env.NEWS_LLM_MODEL?.trim() || provider.defaultModel,
      };
    }
  }
  return null;
}

// Un appel de complétion, réponse texte brute (le JSON est extrait par
// l'appelant). `systemPrompt` porte le guide de style de la tâche.
export async function callProvider(llm, userPrompt, systemPrompt) {
  const { provider, key, model } = llm;
  let url;
  let headers;
  let body;
  if (provider === 'anthropic') {
    url = PROVIDERS.anthropic.endpoint;
    headers = { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' };
    body = { model, max_tokens: 4096, temperature: 0.6, system: systemPrompt, messages: [{ role: 'user', content: userPrompt }] };
  } else if (provider === 'openai' || provider === 'mistral') {
    url = PROVIDERS[provider].endpoint;
    headers = { 'content-type': 'application/json', authorization: `Bearer ${key}` };
    body = {
      model, temperature: 0.6, max_tokens: 4096, response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
    };
  } else {
    url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
    headers = { 'content-type': 'application/json' };
    body = {
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: { temperature: 0.6, maxOutputTokens: 4096, responseMimeType: 'application/json' },
    };
  }
  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120000),
  });
  if (!response.ok) throw new Error(`${provider} HTTP ${response.status} : ${(await response.text()).slice(0, 300)}`);
  const payload = await response.json();
  if (provider === 'anthropic') {
    return (payload.content || []).map((part) => part.text || '').join('');
  }
  if (provider === 'gemini') {
    return (payload.candidates?.[0]?.content?.parts || []).map((part) => part.text || '').join('');
  }
  return payload.choices?.[0]?.message?.content || '';
}
