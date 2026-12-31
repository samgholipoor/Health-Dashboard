import http from 'node:http';
import { URL } from 'node:url';

const PORT = Number(process.env.PORT || 4179);
const GARMIN = 'https://personal.connectapi.garmin.com';
let apiKey = '';
let accessToken = '';
let openAiKey = String(process.env.OPENAI_API_KEY || '').trim();
let openAiKeyState = openAiKey ? 'unvalidated' : 'missing';
let openAiKeyMessage = '';
let openAiModels = [];
let openAiModel = '';
const DEFAULT_OPENAI_MODEL = 'gpt-6.3-astra';

async function fetchOpenAiModels(key) {
  const ids = [];
  let cursor = '';
  for (let page = 0; page < 20; page += 1) {
    const endpoint = new URL('https://api.openai.com/v1/models');
    endpoint.searchParams.set('limit', '100');
    if (cursor) endpoint.searchParams.set('after', cursor);
    const response = await fetch(endpoint, { headers: { Authorization: `Bearer ${key}` } });
    if (!response.ok) return { ok: false, status: response.status };
    const catalog = await response.json();
    ids.push(...(catalog.data || []).map((item) => item.id).filter((id) => typeof id === 'string'));
    if (!catalog.has_more || !catalog.last_id || catalog.last_id === cursor) break;
    cursor = catalog.last_id;
  }
  return { ok: true, models: [...new Set(ids)] };
}

async function validateOpenAiKey(key) {
  if (!key) {
    openAiKey = '';
    openAiKeyState = 'missing';
    openAiKeyMessage = '';
    openAiModels = [];
    openAiModel = '';
    return { state: openAiKeyState, message: openAiKeyMessage };
  }
  openAiKey = key;
  openAiKeyState = 'checking';
  try {
    const catalog = await fetchOpenAiModels(key);
    if (catalog.ok) {
      openAiModels = catalog.models;
      openAiKeyState = 'valid';
      openAiKeyMessage = '';
      if (!openAiModels.includes(openAiModel)) openAiModel = openAiModels.includes(DEFAULT_OPENAI_MODEL) ? DEFAULT_OPENAI_MODEL : '';
    } else if (catalog.status === 401 || catalog.status === 403) {
      openAiKeyState = 'invalid';
      openAiKeyMessage = 'OpenAI rejected this API key. Check it and try again.';
      openAiModels = [];
      openAiModel = '';
    } else {
      openAiKeyState = 'unavailable';
      openAiKeyMessage = `OpenAI could not validate the key right now (HTTP ${catalog.status}). Try again.`;
      openAiModels = [];
      openAiModel = '';
    }
  } catch {
    openAiKeyState = 'unavailable';
    openAiKeyMessage = 'Could not reach OpenAI to validate the key. Check your connection and try again.';
    openAiModels = [];
    openAiModel = '';
  }
  return { state: openAiKeyState, message: openAiKeyMessage };
}

const allowedRoots = [
  '/activity-service/', '/activitylist-service/', '/biometric-service/',
  '/download-service/', '/fitnessage-service/', '/goal-service/', '/hrv-service/',
  '/metrics-service/', '/nutrition-service/', '/periodichealth-service/', '/sleep-service/',
  '/userprofile-service/', '/usersummary-service/', '/weight-service/',
  '/wellness-service/', '/wellnessactivity-service/',
];

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

function removePersonalIdentifiers(value) {
  if (Array.isArray(value)) return value.map(removePersonalIdentifiers);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value)
    .filter(([key]) => !/^(userProfile(Id|Pk)|userId|deviceSerialNumber)$/i.test(key))
    .map(([key, child]) => [key, removePersonalIdentifiers(child)]));
}

function responseText(payload) {
  return (payload.output || []).flatMap((item) => item.content || [])
    .filter((part) => part.type === 'output_text')
    .map((part) => part.text || '')
    .join('\n').trim();
}

async function readJson(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (req.method === 'GET' && url.pathname === '/api/status') {
      return send(res, 200, { connected: Boolean(accessToken) });
    }
    if (req.method === 'POST' && url.pathname === '/api/connect') {
      const payload = await readJson(req);
      const suppliedKey = String(payload.apiKey || '').trim();
      if (!suppliedKey) return send(res, 400, { error: 'Enter your Garmin Personal API key.' });
      const response = await fetch(`${GARMIN}/personalapitoken-service/personal-api/personal-api-key/token`, {
        method: 'POST', headers: { Authorization: `ApiKey ${suppliedKey}`, Accept: '*/*' },
      });
      const tokenText = (await response.text()).trim();
      if (!response.ok) return send(res, response.status, { error: tokenText || `Garmin returned HTTP ${response.status}.` });
      if (!tokenText) return send(res, 502, { error: 'Garmin returned an empty access token.' });
      apiKey = suppliedKey;
      accessToken = tokenText;
      return send(res, 200, { connected: true });
    }
    if (req.method === 'POST' && url.pathname === '/api/disconnect') {
      apiKey = '';
      accessToken = '';
      return send(res, 200, { connected: false });
    }
    if (req.method === 'GET' && url.pathname === '/api/coach/status') {
      if (openAiKeyState === 'unvalidated') await validateOpenAiKey(openAiKey);
      return send(res, 200, {
        state: openAiKeyState,
        message: openAiKeyMessage,
        models: openAiKeyState === 'valid' ? openAiModels : [],
        model: openAiKeyState === 'valid' ? (openAiModel || null) : null,
        defaultModel: openAiKeyState === 'valid' && openAiModels.includes(DEFAULT_OPENAI_MODEL) ? DEFAULT_OPENAI_MODEL : null,
      });
    }
    if (req.method === 'POST' && url.pathname === '/api/coach/settings') {
      const payload = await readJson(req);
      const suppliedKey = String(payload.apiKey || '').trim();
      const status = await validateOpenAiKey(suppliedKey);
      return send(res, 200, {
        ...status,
        models: openAiKeyState === 'valid' ? openAiModels : [],
        model: openAiKeyState === 'valid' ? (openAiModel || null) : null,
        defaultModel: openAiKeyState === 'valid' && openAiModels.includes(DEFAULT_OPENAI_MODEL) ? DEFAULT_OPENAI_MODEL : null,
      });
    }
    if (req.method === 'POST' && url.pathname === '/api/coach/model') {
      if (openAiKeyState !== 'valid') return send(res, 409, { error: 'Validate an OpenAI API key before choosing a model.' });
      const payload = await readJson(req);
      const selectedModel = String(payload.model || '');
      if (!selectedModel) {
        openAiModel = '';
        return send(res, 200, { state: openAiKeyState, models: openAiModels, model: null, defaultModel: openAiModels.includes(DEFAULT_OPENAI_MODEL) ? DEFAULT_OPENAI_MODEL : null });
      }
      if (!openAiModels.includes(selectedModel)) return send(res, 400, { error: 'Choose a model returned for this API key.' });
      openAiModel = selectedModel;
      return send(res, 200, { state: openAiKeyState, models: openAiModels, model: openAiModel, defaultModel: openAiModels.includes(DEFAULT_OPENAI_MODEL) ? DEFAULT_OPENAI_MODEL : null });
    }
    if (req.method === 'POST' && url.pathname === '/api/coach') {
      if (openAiKeyState !== 'valid' || !openAiKey) {
        const message = openAiKeyState === 'invalid'
          ? 'Your OpenAI API key is invalid. Update it in Settings to use the AI coach.'
          : 'Add and validate an OpenAI API key in Settings to use the AI coach.';
        return send(res, 503, { error: message });
      }
      if (!openAiModel) return send(res, 503, { error: 'Choose an OpenAI model in Settings before using the AI coach.' });
      const payload = await readJson(req);
      if (!payload.activity || typeof payload.activity !== 'object') return send(res, 400, { error: 'Activity details are missing.' });
      const model = openAiModel;
      const activityData = removePersonalIdentifiers(payload.activity);
      const response = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: { Authorization: `Bearer ${openAiKey}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          model,
          store: false,
          instructions: 'You are a thoughtful endurance running coach. Analyze only the Garmin activity data provided. Do not invent missing measurements or imply certainty where the data is incomplete. Explain what the numbers suggest in practical, encouraging language. Discuss effort and pacing only when supported by the data. Give a brief workout summary, notable strengths, one or two practical improvements, and a sensible next-run suggestion. Do not diagnose health conditions or make medical claims. If a metric is absent, say so plainly. Keep the response concise and format it with short headings and bullets.',
          input: `Analyze this Garmin running activity and its available workout/split data:\n${JSON.stringify(activityData)}`,
          max_output_tokens: 1200,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) return send(res, response.status, { error: result.error?.message || `OpenAI returned HTTP ${response.status}.` });
      const analysis = responseText(result);
      if (!analysis) return send(res, 502, { error: 'The model returned no coaching text.' });
      return send(res, 200, { analysis, model });
    }
    if (req.method === 'GET' && url.pathname === '/api/garmin') {
      if (!accessToken) return send(res, 401, { error: 'Connect your Garmin API key first.' });
      const path = url.searchParams.get('path') || '';
      if (!path.startsWith('/') || path.includes('..') || !allowedRoots.some((root) => path.startsWith(root))) {
        return send(res, 400, { error: 'That Garmin endpoint is not in the supported API list.' });
      }
      const target = new URL(GARMIN + path);
      for (const [key, value] of url.searchParams) if (key !== 'path') target.searchParams.append(key, value);
      let upstream = await fetch(target, { headers: { Authorization: `Bearer ${accessToken}`, Accept: '*/*' } });
      if (upstream.status === 401 && apiKey) {
        const renewed = await fetch(`${GARMIN}/personalapitoken-service/personal-api/personal-api-key/token`, {
          method: 'POST', headers: { Authorization: `ApiKey ${apiKey}`, Accept: '*/*' },
        });
        const renewedText = (await renewed.text()).trim();
        if (renewed.ok && renewedText) {
          accessToken = renewedText;
          upstream = await fetch(target, { headers: { Authorization: `Bearer ${accessToken}`, Accept: '*/*' } });
        }
      }
      const body = Buffer.from(await upstream.arrayBuffer());
      res.writeHead(upstream.status, {
        'content-type': upstream.headers.get('content-type') || 'application/octet-stream',
        'cache-control': 'no-store',
      });
      return res.end(body);
    }
    return send(res, 404, { error: 'Not found.' });
  } catch (error) {
    return send(res, 500, { error: error instanceof Error ? error.message : 'Unexpected server error.' });
  }
});

server.listen(PORT, '127.0.0.1', () => console.log(`Garmin dashboard API listening on http://127.0.0.1:${PORT}`));
