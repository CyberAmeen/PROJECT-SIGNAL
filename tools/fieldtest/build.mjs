// Builds fieldtest-data.js: the FIELD TEST question bank (plan H5). Every answer comes from a sourced field of a record
// already in the app: its year, the agency line of a Vault file, its status badge, its country, or a person's on-record quote.
// Run from the repo root: node tools/fieldtest/build.mjs   then   node tools/fieldtest/check.mjs
import fs from 'fs';
import { load, agencyOf, AGENCIES, VAULT_ST, WATCH_ST, WORLD_ST, fmtY, sentence } from './lib.mjs';
const D = load(), Q = [];
let seed = 20261205; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();
// q: [id, type, prompt, context line, options (correct one first unless fixed), answer index, fixed order 0/1, explanation, deck, record id]
const add = (id, type, prompt, sub, opts, ans, fixed, why, deck, rid) => Q.push([id, type, prompt, sub, opts, ans, fixed, why, deck, rid]);

// 1. Which came first? Two dated records from different years, no more than 15 years apart (plan F3).
{
  const pool = shuffle([...D.atlas, ...D.world, ...D.vault, ...D.watch].filter(r => r.y != null && r.title.length <= 64 && !/\b\d{4}\b/.test(r.title)));
  const used = new Set(); let n = 0;
  for (let i = 0; i < pool.length && n < 190; i++) {
    const a = pool[i]; if (used.has(a.id)) continue;
    const b = pool.find((x, j) => j > i && !used.has(x.id) && x.y !== a.y && Math.abs(x.y - a.y) <= 15); if (!b) continue;
    used.add(a.id); used.add(b.id); const [e, l] = a.y < b.y ? [a, b] : [b, a];
    add(`f:${e.id}:${l.id}`, 'first', 'Which came first?', '', [e.title, l.title], 0, 0, `${e.title}: ${fmtY(e.y)}. ${l.title}: ${fmtY(l.y)}.`, e.deck, e.id); n++;
  }
}
// 2. Which agency wrote this? A Vault file's short line, when it does not give the agency away.
{
  const tell = /air force|usaf|blue book|fbi|bureau|hoover|cia\b|central intelligence|nasa|congress|senate|house|hearing|aaro|odni|pentagon|defense|navy|australia|raaf|colorado|condon|air materiel|twining|intelligence community/i;
  for (const d of D.vault) { const a = agencyOf(d.agency); if (!a || !d.short || tell.test(d.short)) continue;
    add(`a:${d.id}`, 'agency', 'Which body wrote this file?', `${d.y}. ${d.short}`, [a, ...shuffle(AGENCIES.filter(x => x !== a)).slice(0, 3)], 0, 0, `${d.title}. ${d.agency}.`, 'vault', d.id); }
}
// 3. Explained or unresolved? The record's own status badge.
{
  const LO = Object.values(WATCH_ST), WO = Object.values(WORLD_ST).filter(l => D.world.some(c => WORLD_ST[c.status] === l));   // only labels the Atlas actually uses
  // Vault files are left out here: a badge on a report describes the document, not one case
  for (const e of D.watch) if (WATCH_ST[e.badge] && e.skeptics) add(`s:watch:${e.id}`, 'status', 'How does the Long Watch mark this entry?', `${fmtY(e.y)}, ${e.place}. ${e.hook}`, LO, LO.indexOf(WATCH_ST[e.badge]), 1, sentence(e.skeptics), 'watch', e.id);
  const by = {}; for (const c of shuffle(D.world)) if (WORLD_ST[c.status] && c.summary) (by[WORLD_ST[c.status]] = by[WORLD_ST[c.status]] || []).push(c);
  const cap = Math.max((by['Explained'] || []).length, (by['Hoax or unreliable'] || []).length);   // "Disputed" is the common label: cap it so it is not always the safe guess
  for (const k of WO) for (const c of (by[k] || []).slice(0, cap)) add(`s:world:${c.id}`, 'status', 'How does the Atlas mark this case?', `${c.title} (${fmtY(c.y)}), ${c.place}`, WO, WO.indexOf(k), 1, sentence(c.summary.split(/(?<=[.!?])\s+/).slice(-1)[0], 240), 'world', c.id);
}
// 4. Where was this? World records whose title does not name the place.
{
  const countries = [...new Set(D.world.map(c => c.country).filter(Boolean))];
  for (const c of D.world) { if (!c.country || !c.summary) continue;
    const words = new Set(norm(c.place + ' ' + c.country).split(' ').filter(w => w.length >= 4)), t = norm(c.title).split(' ');
    if (norm(c.title).includes(norm(c.country))) continue;
    if (t.some(w => words.has(w)) || /\b(ufo|uap)\b/i.test(c.title) && t.length < 3) continue;
    const s1 = sentence(c.summary, 200);
    add(`w:${c.id}`, 'where', 'Where was this reported?', `${c.title} (${fmtY(c.y)})`, [c.country, ...shuffle(countries.filter(x => x !== c.country)).slice(0, 3)], 0, 0, `${c.place}. ${s1}`, 'world', c.id); }
}
// 5. Who said it? On-record quotes from Persons of Interest.
{
  const names = D.people.map(p => p.name);
  for (const p of D.people) { if (!p.quote || !p.quote.q || norm(p.quote.q).includes(norm(p.name.split(' ').pop()))) continue;
    add(`q:${p.id}`, 'who', 'Who said it?', `“${p.quote.q}” ${p.quote.when ? '(' + p.quote.when + ')' : ''}`.trim(), [p.name, ...shuffle(names.filter(x => x !== p.name)).slice(0, 3)], 0, 0, `${p.name}. ${p.line}`, 'people', p.id); }
}
const byType = {}; for (const q of Q) byType[q[1]] = (byType[q[1]] || 0) + 1;
const out = `/* GENERATED by tools/fieldtest/build.mjs. Do not edit. FIELD TEST question bank: every answer is a sourced field of a record in the app. */\nwindow.PSFieldTestData=${JSON.stringify({ v: 1, n: Q.length, q: Q })};\n`;
fs.writeFileSync('fieldtest-data.js', out);
console.log(Q.length, 'questions', byType, out.length, 'bytes');
