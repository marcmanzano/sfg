// Minimal Gemini API client (Google AI Studio key) using plain fetch.
// Handles throttling per model, retries with backoff on 429/5xx, JSON output
// and optional Google Search grounding.
import { CONFIG } from './config.mjs';

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';
const lastCall = new Map();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function throttle(model) {
  const interval = model === CONFIG.writerModel ? CONFIG.writerIntervalMs : CONFIG.liteIntervalMs;
  const wait = (lastCall.get(model) ?? 0) + interval - Date.now();
  if (wait > 0) await sleep(wait);
  lastCall.set(model, Date.now());
}

export class QuotaExhaustedError extends Error {}

/** Extract the first JSON object/array from a model response. */
export function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {}
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) {
    try {
      return JSON.parse(fenced[1]);
    } catch {}
  }
  const start = text.search(/[[{]/);
  const end = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']'));
  if (start >= 0 && end > start) return JSON.parse(text.slice(start, end + 1));
  throw new Error('Model response is not valid JSON');
}

/**
 * Call Gemini.
 * @param {object} o
 * @param {string} o.model
 * @param {string} o.system   System instruction
 * @param {string} o.prompt   User prompt
 * @param {object} [o.schema] JSON schema for the response (enables JSON mode)
 * @param {boolean} [o.search] Enable Google Search grounding
 * @param {string} [o.thinkingLevel] Reasoning effort ('minimal'|'low'|'medium'|'high')
 * @param {number} [o.temperature]
 * @returns {Promise<{ text: string, json?: any, groundingSources: {title:string, url:string}[] }>}
 */
export async function generate({ model, system, prompt, schema, search = false, thinkingLevel, temperature = 0.7 }) {
  if (!CONFIG.apiKey) throw new Error('GEMINI_API_KEY is not set');
  let useSchema = !!schema;
  let useSearch = search && CONFIG.useSearch;
  let thinking = thinkingLevel;

  for (let attempt = 1; attempt <= 6; attempt++) {
    await throttle(model);
    const body = {
      systemInstruction: system ? { parts: [{ text: system }] } : undefined,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      tools: useSearch ? [{ google_search: {} }] : undefined,
      generationConfig: {
        temperature,
        ...(thinking ? { thinkingConfig: { thinkingLevel: thinking } } : {}),
        ...(useSchema ? { responseMimeType: 'application/json', responseJsonSchema: schema } : {}),
      },
    };
    let res;
    try {
      res = await fetch(`${ENDPOINT}/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': CONFIG.apiKey },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(180_000),
      });
    } catch (err) {
      if (thinking && thinking !== 'minimal' && /timeout|abort/i.test(err.message)) {
        const next = thinking === 'high' ? 'medium' : thinking === 'medium' ? 'low' : 'minimal';
        console.warn(`  ⚠ timeout with thinking=${thinking}, lowering to ${next} and retrying…`);
        thinking = next;
      } else {
        console.warn(`  ⚠ network error (${err.message}), retrying…`);
      }
      await sleep(5000 * attempt);
      continue;
    }

    if (res.ok) {
      const data = await res.json();
      const cand = data.candidates?.[0];
      const text = (cand?.content?.parts ?? [])
        .filter((p) => typeof p.text === 'string' && !p.thought)
        .map((p) => p.text)
        .join('')
        .trim();
      if (!text) {
        console.warn(`  ⚠ empty response (finishReason=${cand?.finishReason}), retrying…`);
        await sleep(3000 * attempt);
        continue;
      }
      const groundingSources = (cand?.groundingMetadata?.groundingChunks ?? [])
        .map((c) => c.web)
        .filter(Boolean)
        .map((w) => ({ title: w.title ?? w.domain ?? w.uri, url: w.uri }));
      let json;
      if (schema) {
        try {
          json = parseJson(text);
        } catch (err) {
          console.warn(`  ⚠ ${err.message}, retrying…`);
          continue;
        }
      }
      return { text, json, groundingSources };
    }

    const errText = await res.text();
    const errMsg = (() => {
      try {
        return JSON.parse(errText)?.error?.message || errText.slice(0, 180);
      } catch {
        return errText.slice(0, 180);
      }
    })().replace(/\s+/g, ' ');

    if (res.status === 429) {
      // On Free Tier, sending google_search triggers a generic 429 with no retryDelay.
      if (useSearch && (!/"retryDelay"/.test(errText) || /search|grounding/i.test(errText))) {
        console.warn(`  ⚠ 429 with google_search (${errMsg.slice(0, 120)}), retrying without Search grounding…`);
        useSearch = false;
        CONFIG.useSearch = false;
        continue;
      }
      // Daily quota exhausted or zero quota limit.
      if (/per.?day|PerDay|daily|"quotaValue":\s*"0"|limit:\s*0/i.test(errText)) {
        throw new QuotaExhaustedError(`Daily quota exhausted for ${model}: ${errMsg.slice(0, 140)}`);
      }
      const retry = Number(errText.match(/"retryDelay":\s*"(\d+)s"/)?.[1] ?? 20);
      console.warn(`  ⏳ rate limited on ${model}, waiting ${retry}s… (${errMsg.slice(0, 120)})`);
      await sleep((retry + 2) * 1000);
      continue;
    }
    if (res.status === 400 && (thinking || useSchema || useSearch)) {
      // Some model/tool combinations reject thinkingConfig or schema+search.
      // Degrade gracefully: drop thinkingConfig if mentioned, then search, then schema.
      console.warn(`  ⚠ 400 from API (${errMsg.slice(0, 160)}), degrading request…`);
      if (thinking && /thinking/i.test(errMsg)) thinking = undefined;
      else if (useSearch && useSchema) useSearch = false;
      else if (useSchema) useSchema = false;
      else thinking = undefined;
      continue;
    }
    if (res.status >= 500) {
      console.warn(`  ⚠ ${res.status} from API (${errMsg.slice(0, 120)}), retrying…`);
      await sleep(8000 * attempt);
      continue;
    }
    throw new Error(`Gemini API ${res.status}: ${errText.slice(0, 500)}`);
  }
  throw new Error(`Gemini API: giving up after retries (${model})`);
}
