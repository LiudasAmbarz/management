'use strict';

const http = require('node:http');

const PORT = Number(process.env.PORT || 8787);
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(payload));
}

async function askGemini(question, systemPrompt, history) {
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  const contents = (history || []).slice(-6).map((msg) => ({
    role: msg.role === 'dad' ? 'model' : 'user',
    parts: [{ text: String(msg.text || '') }]
  }));
  contents.push({ role: 'user', parts: [{ text: question }] });

  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { temperature: 0.6, maxOutputTokens: 450 }
    })
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Gemini ${resp.status}: ${text.slice(0, 180)}`);
  }
  const data = await resp.json();
  const reply = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim();
  if (!reply) throw new Error('Empty Gemini reply');
  return { reply, provider: 'gemini', model };
}

async function askOpenAi(question, systemPrompt, history) {
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const messages = [{ role: 'system', content: systemPrompt }];
  (history || []).slice(-6).forEach((msg) => {
    messages.push({
      role: msg.role === 'dad' ? 'assistant' : 'user',
      content: String(msg.text || '')
    });
  });
  messages.push({ role: 'user', content: question });

  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({ model, messages, temperature: 0.6, max_tokens: 450 })
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`OpenAI ${resp.status}: ${text.slice(0, 180)}`);
  }
  const data = await resp.json();
  const reply = data?.choices?.[0]?.message?.content?.trim();
  if (!reply) throw new Error('Empty OpenAI reply');
  return { reply, provider: 'openai', model };
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end();
    return;
  }

  if (req.method === 'GET' && req.url === '/health') {
    sendJson(res, 200, {
      ok: true,
      configuredProvider: GEMINI_API_KEY ? 'gemini' : (OPENAI_API_KEY ? 'openai' : 'none')
    });
    return;
  }

  if (req.method === 'POST' && req.url === '/api/ask-dad') {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 100000) req.destroy();
    });
    req.on('end', async () => {
      try {
        const body = JSON.parse(raw || '{}');
        const question = String(body.question || '').trim();
        const systemPrompt = String(body.systemPrompt || 'You are Money Dad, a helpful Lithuanian financial mentor.');
        const history = Array.isArray(body.history) ? body.history : [];

        if (!question) {
          sendJson(res, 400, { error: 'Missing question' });
          return;
        }
        if (GEMINI_API_KEY) {
          const out = await askGemini(question, systemPrompt, history);
          sendJson(res, 200, out);
          return;
        }
        if (OPENAI_API_KEY) {
          const out = await askOpenAi(question, systemPrompt, history);
          sendJson(res, 200, out);
          return;
        }
        sendJson(res, 503, {
          error: 'No GEMINI_API_KEY or OPENAI_API_KEY set in environment.'
        });
      } catch (err) {
        sendJson(res, 500, { error: err.message || 'Server error' });
      }
    });
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`[Money Dad AI Proxy] listening on http://localhost:${PORT}`);
  console.log(`Configured key: ${GEMINI_API_KEY ? 'GEMINI_API_KEY' : (OPENAI_API_KEY ? 'OPENAI_API_KEY' : 'NONE (set GEMINI_API_KEY or OPENAI_API_KEY)')}`);
});
