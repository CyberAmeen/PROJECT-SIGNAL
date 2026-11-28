// FIRST CONTACT live poll — anonymous cadet verdicts (no accounts, no personal data).
// GET  /v1/poll/fc  → { counts: {nothing, mostly, unknown, visited}, total }
// POST /v1/poll/fc  { vote, voter }  voter = a random per-device hash generated in the browser (hex, 32–64 chars).
// One vote per voter (changing it moves the count). Only the site's own origin may vote; light per-IP rate limit.
// KV is eventually consistent, so concurrent votes can occasionally race; the tally is a public indicator, not an election.
export const OPTIONS = ['nothing', 'mostly', 'unknown', 'visited'];
const total = c => OPTIONS.reduce((s, o) => s + (c[o] || 0), 0);
async function sha(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32); }
export async function handlePoll(request, env, reply, { originOk }) {
  const kv = env.SENTINEL_KV, pre = env.KEY_PREFIX || '', ck = pre + 'poll:fc:counts';
  const read = async () => ({ ...Object.fromEntries(OPTIONS.map(o => [o, 0])), ...((await kv.get(ck, 'json')) || {}) });
  if (request.method === 'GET') { const c = await read(); return reply({ poll: 'fc', counts: c, total: total(c) }); }
  if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  if (!originOk) return reply({ error: 'Forbidden' }, 403);
  const raw = await request.text(); if (raw.length > 512) return reply({ error: 'Too large' }, 413);
  let b = {}; try { b = JSON.parse(raw); } catch { return reply({ error: 'Bad JSON' }, 400); }
  const vote = String(b.vote || ''), voter = String(b.voter || '');
  if (!OPTIONS.includes(vote) || !/^[a-f0-9]{32,64}$/.test(voter)) return reply({ error: 'Bad vote' }, 400);
  const ip = request.headers.get('CF-Connecting-IP') || 'na', rk = pre + 'poll:fc:rl:' + (await sha(ip + ':' + new Date().toISOString().slice(0, 13)));
  const n = +(await kv.get(rk)) || 0; if (n >= 30) return reply({ error: 'Slow down' }, 429);
  await kv.put(rk, String(n + 1), { expirationTtl: 3900 });
  const vk = pre + 'poll:fc:v:' + voter, prev = await kv.get(vk), c = await read();
  if (prev === vote) return reply({ ok: true, unchanged: true, counts: c, total: total(c) });
  if (prev && OPTIONS.includes(prev)) c[prev] = Math.max(0, (c[prev] || 0) - 1);
  c[vote] = (c[vote] || 0) + 1;
  await kv.put(ck, JSON.stringify(c)); await kv.put(vk, vote, { expirationTtl: 60 * 60 * 24 * 400 });
  return reply({ ok: true, counts: c, total: total(c) });
}
