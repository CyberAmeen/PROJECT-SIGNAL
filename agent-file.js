/* PROJECT SIGNAL — AGENT FILE (lazy). The dossier behind the AGENT pill: ID card, Decrypt record, Anomaly Codex,
 * Transmission Log, Declassified documents, reserved Field Agent clearance, alert preferences, export / restore. */
(() => {
  'use strict';
  const A = window.PSAgent, C = window.PSClock, H = window.PSHooked; if (!A || !C) return;
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const TC = { common: '#9fb3c8', uncommon: '#7dffc8', rare: '#78e8ff', legendary: '#ffd98a', mythic: '#ff9fe0' } /* Art Bible §8 rarity colours */;
  const WHERE = { hub: 'the hub', intel: 'Intel', atlas: 'the Atlas', lw: 'the Long Watch', decrypt: 'the Decrypt', vault: 'the Vault', world: 'the globe', fc: 'First Contact', oe: 'Other Earths', any: 'anywhere' };
  const COND = c => !c ? '' : c === 'night' ? ' · after dark' : c === 'fullmoon' ? ' · full moon' : c === 'live' ? ' · during a Gold Signal' : c.startsWith('date:') ? ' · on certain dates' : c.startsWith('story:') ? ' · after a transmission' : '';
  let el = null, lastFocus = null;
  const INS = { cadet: 'cadet', agent: 'agent', field: 'investigator', commander: 'director' };
  // where each clearance line sends you (plan A6: every item in "next clearance" is a link)
  const GO = { fc: 'Finish a First Contact chapter', start: 'Read a Start Here file', vault: 'Open a Vault file', atlas: 'Open an Atlas case', watch: 'Open a Long Watch entry', people: 'Open a People file', threads: 'Finish a Case Thread', decrypt: 'Solve today\'s Decrypt', deepfile: 'Play today\'s Deep File' };
  const LAUNCH = { fc: 'fc-launch', start: 'vault-launch', vault: 'vault-launch', atlas: 'atlas-launch', watch: 'lw-launch' };
  async function go(id) {
    if (id === 'decrypt') return (await H.decrypt()).open(); if (id === 'deepfile') return (await H.deepfile()).open();
    close(); setTimeout(() => { if (LAUNCH[id]) { const b = document.getElementById(LAUNCH[id]); b && b.click(); } else if (id === 'people' && window.PSPeople) window.PSPeople.open(); else if (id === 'threads') { const sh = document.querySelector('.pt-shelf'); sh && sh.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); } }, RM() ? 0 : 320);
  }
  /* PROMOTION: one card, the insignia drawn once, one success haptic. Nothing loops. */
  let pr = null;
  function promote(c) {
    if (pr) pr.remove();
    pr = document.createElement('div'); pr.className = 'hk-modal pr-modal'; pr.setAttribute('role', 'dialog'); pr.setAttribute('aria-modal', 'true'); pr.setAttribute('aria-labelledby', 'pr-h');
    pr.innerHTML = `<div class="hk-scrim" data-x></div><section class="pr-card"><span class="pr-k">PROMOTION</span><div class="pr-ins" aria-hidden="true">${window.PSInsignia ? PSInsignia.rank(INS[c.grade]) : ''}</div><h2 id="pr-h">${c.name}</h2><p>Clearance ${c.total}. Earned by reading the record, one file at a time.</p><div class="pr-row"><button type="button" class="hk-btn hk-primary" data-x>CONTINUE</button><button type="button" class="hk-btn" data-prshare>SHARE</button></div><p class="pr-msg" role="status" aria-live="polite"></p></section>`;
    document.body.appendChild(pr);
    const shut = () => { pr.classList.remove('in'); const m = pr; setTimeout(() => { m.hidden = true; m.remove(); if (pr === m) pr = null; if (!document.querySelector('.hk-modal.in')) document.documentElement.classList.remove('hk-lock'); }, RM() ? 0 : 260); };
    pr.addEventListener('click', async e => { if (e.target.closest('[data-x]')) return shut(); if (e.target.closest('[data-prshare]')) { let r = 'text'; try { r = await (await H.card()).share('rank', { name: c.name, total: c.total }); } catch {} if (r === 'copied') pr.querySelector('.pr-msg').textContent = 'Copied.'; else if (r === 'text') pr.querySelector('.pr-msg').textContent = `I made ${c.name} on Project Signal. Clearance ${c.total}.`; } });
    document.documentElement.classList.add('hk-lock'); requestAnimationFrame(() => pr.classList.add('in'));
    try { const N = window.PSNative; N && N.isNative && N.haptic('success'); } catch {}
    setTimeout(() => { const b = pr && pr.querySelector('[data-x].hk-btn'); b && b.focus({ preventScroll: true }); }, 60);
  }

  function build() {
    el = document.createElement('div'); el.className = 'hk-modal af-modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'af-h');
    el.innerHTML = `<div class="hk-scrim" data-x></div><section class="hk-sheet af-sheet"><header class="hk-head"><div><span class="hk-kick">◈ AGENT FILE</span><h2 id="af-h"></h2></div><button class="hk-x" type="button" data-x aria-label="Close">${PSI('close','agent')}</button></header><div class="hk-scroll af-body"></div></section>`;
    document.body.appendChild(el);
    el.addEventListener('click', onClick); el.addEventListener('change', onChange);
    document.addEventListener('keydown', e => { if (el && !el.hidden && e.key === 'Escape' && !document.querySelector('.sg-modal.in,.hk-dc-modal.in,.df-modal.in,.ab-modal.in,.bd-modal.in')) { e.preventDefault(); close(); } });
  }
  function stats() {
    const days = Object.entries(A.state.decrypt.days).filter(([, d]) => d.done), won = days.filter(([, d]) => d.ok), dist = [0, 0, 0, 0, 0, 0];
    won.forEach(([, d]) => { dist[Math.min(6, d.g.length) - 1]++; }); return { played: days.length, won: won.length, dist };
  }
  function render() {
    const s = A.state, st = stats(), max = Math.max(1, ...st.dist), L = (window.PSAnomalies && window.PSAnomalies.list) || [], fx = window.PSAnomFX;
    const codexN = Object.keys(s.codex).length, day = Math.max(0, C.day()), avail = Math.min(30, day), logN = Object.keys(s.log).filter(k => +k <= avail).length;
    const docs = Object.values(s.docs).sort((a, b) => b.n - a.n), p = s.prefs || {};
    el.querySelector('#af-h').textContent = A.id;
    el.querySelector('.af-body').innerHTML = `
      <div class="af-id">${fx ? fx.foil() : ''}<div class="af-emb${window.PSInsignia ? ' is-ins' : ''}" aria-hidden="true">${window.PSInsignia ? PSInsignia.rank(A.rank === 'cadet' ? 'cadet' : 'agent') : '<img src="app/emblem.svg" alt="">'}</div><div><span class="k">CALLSIGN</span><b>${esc(A.id)}</b><span>Enlisted ${new Date(s.created).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })} · Rank: ${A.clearance().name}${s.fc && s.fc.briefed ? ` · <em class="af-briefed">${PSI('seal', 'fc', 'psi-gap')}BRIEFED</em>` : ''}</span>${A.rank === 'cadet' ? '<button type="button" class="hk-btn af-fc" data-fc>START CADET TRAINING</button>' : ''}</div></div>
      <section class="af-sec"><h3>DAILY DECRYPT</h3><div class="af-nums"><span><b>${s.decrypt.cur}</b>CURRENT STREAK</span><span><b>${s.decrypt.best}</b>BEST</span><span><b>${st.won}</b>SOLVED</span><span><b>${st.played ? Math.round(st.won / st.played * 100) : 0}%</b>WIN RATE</span></div>
        <div class="af-dist" aria-label="Guess distribution">${st.dist.map((v, i) => `<div><span>${i + 1}</span><i style="--w:${Math.max(6, v / max * 100)}%">${v}</i></div>`).join('')}</div>
        <button type="button" class="hk-btn hk-primary" data-dc>${s.decrypt.days[day] && s.decrypt.days[day].done ? 'REVIEW TODAY\'S DECRYPT' : `PLAY DECRYPT #${Math.max(1, day)}`}</button></section>
      <section class="af-sec"><h3>FIELD PASSPORT</h3>${(() => { const P = window.PSPassport && window.PSPassport.summary(); return P ? `<div class="af-nums"><span><b>${P.got}</b>OF ${P.total} COUNTRIES</span><span><b>${P.files}</b>OF ${P.all} FILES</span></div>` : '<p class="af-fine">Counting countries.</p>'; })()}
        <p class="af-fine">Countries you have opened a file from. Kept on this device; nothing is sent anywhere.</p><button type="button" class="hk-btn" data-pp>OPEN PASSPORT</button></section>
      ${(() => { const f = s.fieldtest || {}; return `<section class="af-sec"><h3>FIELD TEST</h3><div class="af-nums"><span><b>${f.n || 0}</b>ANSWERED</span><span><b>${f.ok || 0}</b>CORRECT</span></div>
        <p class="af-fine">An endless, untimed quiz. Every answer comes from a sourced record in this archive.</p><button type="button" class="hk-btn" data-ft>OPEN FIELD TEST</button></section>`; })()}
      ${(() => { const f = s.deepfile || { days: {} }, done = Object.values(f.days).filter(d => d.done), sums = done.map(d => (d.pts || []).reduce((x, y) => x + (y || 0), 0)), td = f.days[day] || {};
        return `<section class="af-sec"><h3>DEEP FILE</h3><div class="af-nums"><span><b>${f.cur || 0}</b>CURRENT STREAK</span><span><b>${f.best || 0}</b>BEST</span><span><b>${done.length}</b>DAYS PLAYED</span><span><b>${sums.length ? Math.max(...sums) : 0}</b>TOP SCORE</span></div>
        <p class="af-fine">Three prompts a day. Scored by how rarely a file is referenced in this archive, not by what other players chose.</p>
        <button type="button" class="hk-btn hk-primary" data-df>${td.done ? 'REVIEW TODAY\'S DEEP FILE' : `PLAY DEEP FILE #${Math.max(1, day)}`}</button></section>`; })()}
      <section class="af-sec"><h3>ANOMALY CODEX <em>${codexN} / ${L.length}</em></h3><p class="af-fine">Rare, playful collectibles that drift across Project Signal. Tap one to capture it. Not evidence of anything.</p>
        <div class="cx-grid">${L.map(a => { const c = s.codex[a.id]; return `<button type="button" class="cx-c cx-${a.tier} ${c ? '' : 'no'}" style="--c:${TC[a.tier]}" ${c ? `data-cx="${a.id}"` : 'aria-disabled="true"'} aria-label="${c ? esc(a.name) + ', ' + a.tier : 'Not yet captured, ' + a.tier + ', seen in ' + WHERE[a.where] + COND(a.cond)}">${c && fx ? fx.foil() : ''}<i class="cx-plate" aria-hidden="true">${fx ? fx.svg(a) : ''}</i><b>${c ? esc(a.name) : '???'}</b><span>${a.tier.toUpperCase()}</span>${c && c.n > 1 ? `<em>×${c.n}</em>` : ''}${c ? '' : `<small>${esc(WHERE[a.where])}${esc(COND(a.cond))}</small>`}</button>`; }).join('')}</div></section>
      ${(() => { const TD = window.PSThreadsData; if (!TD) return ''; const got = TD.threads.filter(t => s.seen && s.seen['thread:' + t.id]); return `<section class="af-sec"><h3>CASE THREADS <em>${got.length} / ${TD.threads.length}</em></h3>${got.length ? `<ul class="af-docs">${got.map(t => `<li><span>${PSI('check','agent')}</span><div><b>${esc(t.t)}</b><small>Finished ${new Date(s.seen['thread:' + t.id]).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</small></div></li>`).join('')}</ul>` : '<p class="af-fine">Finish a Case Thread on Mission Control and it is stamped here.</p>'}</section>`; })()}
      <section class="af-sec af-sig"><h3>TRANSMISSION LOG <em>${logN} / ${avail}</em></h3><p class="af-fine">THE SIGNAL — an original story (fiction). One fragment a day for 30 days; missed ones wait for you.</p><button type="button" class="hk-btn" data-log>OPEN THE TRANSMISSION LOG</button></section>
      <section class="af-sec"><h3>DECLASSIFIED DOCUMENTS <em>${docs.length}</em></h3>${docs.length ? `<ul class="af-docs">${docs.slice(0, 12).map(d => `<li><span>#${d.n}</span><div><b>${esc(String(d.w || '').toUpperCase())}</b><button type="button" class="af-vlink" data-vault="${d.n}">${esc(d.title)} — open in the Vault ›</button><small>${esc(d.agency)} · ${esc(d.date)}</small></div></li>`).join('')}</ul>` : '<p class="af-fine">Every Decrypt you solve files its source document here, ready for the Declassified Files archive.</p>'}</section>
      ${(() => { const c = A.clearance(), nx = c.next, todo = c.parts.filter(p => p.n < p.cap && GO[p.id]).sort((x, y) => (x.n / x.cap) - (y.n / y.cap)).slice(0, 3);
        const pass = (s.decrypt.pass || [])[0], passDay = pass ? new Date(Date.UTC(...C.launch) + (pass - 1) * 864e5).toLocaleDateString(undefined, { weekday: 'long', timeZone: 'UTC' }) : '';
        return `<section class="af-sec af-clr"><h3>CLEARANCE <em>${c.total}</em></h3>
        <div class="af-grade"><span class="af-gi" aria-hidden="true">${window.PSInsignia ? PSInsignia.rank(INS[c.grade]) : ''}</span><div><b>${c.name}</b><span>${nx ? `${nx.need} more to ${nx.name}` : 'Highest clearance reached'}</span></div></div>
        ${nx ? `<div class="af-bar" role="img" aria-label="Clearance ${c.total} of ${nx.at}"><i style="width:${Math.min(100, Math.round(c.total / nx.at * 100))}%"></i></div>` : ''}
        ${nx && todo.length ? `<p class="af-fine">Quickest ways there:</p><div class="af-todo">${todo.map(p => `<button type="button" data-go="${p.id}">${GO[p.id]}<small>${p.n} of ${p.cap}</small></button>`).join('')}</div>` : ''}
        <details class="af-rules"><summary>How clearance is counted</summary><p class="af-fine">One point for each thing done once. FIELD AGENT at 25, COMMANDER at 60. Nothing here depends on notifications, and it never goes down.</p><ul>${c.parts.map(p => `<li><span>${p.label}</span><b>${p.n} / ${p.cap}</b></li>`).join('')}</ul></details>
        ${pass ? `<p class="af-fine">Leave pass used on ${passDay}: one missed Decrypt day a week does not break a streak.</p>` : '<p class="af-fine">Leave pass: one missed Decrypt day a week does not break a streak. It is applied automatically.</p>'}</section>`; })()}
      <section class="af-sec"><h3>ALERTS</h3>
        <label class="af-tg"><input type="checkbox" data-pref="notifDecrypt" ${p.notifDecrypt ? 'checked' : ''}><span><b>Daily Decrypt is live</b><small>A nudge when the new puzzle opens, at your time.</small></span></label>
        <label class="af-time">Time <select data-pref="notifTime">${[8, 9, 10, 12, 15, 18, 20, 21].map(h => `<option value="${h}" ${(p.notifTime || 9) === h ? 'selected' : ''}>${new Date(2000, 0, 1, h).toLocaleTimeString(undefined, { hour: 'numeric' })}</option>`).join('')}</select></label>
        <label class="af-tg"><input type="checkbox" data-pref="notifSignal" ${p.notifSignal ? 'checked' : ''}><span><b>New transmission received</b><small>When a new fragment of THE SIGNAL arrives.</small></span></label>
        <p class="af-fine">Saved on this device. These alerts go through Pocket Signal (same 3-a-day cap and quiet hours, Gold Signals always first) and switch on once the alert server update ships.</p></section>
      <section class="af-sec"><h3>TRANSFER YOUR FILE</h3><p class="af-fine">No account, no sign-in. Your file lives on this device. Move it with a transfer code or a file.</p>
        <div class="af-row"><button type="button" class="hk-btn" data-exp>MAKE TRANSFER CODE</button><button type="button" class="hk-btn" data-dl>DOWNLOAD FILE</button></div>
        <textarea class="af-code" rows="3" readonly hidden aria-label="Your transfer code"></textarea>
        <details class="af-restore"><summary>Restore from a code or file</summary><textarea class="af-in" rows="3" placeholder="Paste a PSA1… code" aria-label="Transfer code to restore"></textarea><div class="af-row"><button type="button" class="hk-btn hk-primary" data-imp>RESTORE</button><label class="hk-btn af-file">CHOOSE FILE<input type="file" accept=".psagent,application/json" hidden></label></div><p class="af-fine">Restoring merges: nothing on this device is lost — solves, captures and fragments are combined and the best streak is kept.</p></details>
        <p class="af-msg" role="status" aria-live="polite"></p></section>
      <section class="af-sec"><h3>YOUR BOARD</h3><p class="af-fine">Everything you have opened, on a timeline and a map, with what connects to it next.</p><button type="button" class="hk-btn" data-board>OPEN YOUR BOARD</button></section>
      <section class="af-sec"><h3>ABOUT PROJECT SIGNAL</h3><p class="af-fine">What is real, what is fiction, sources, credits, privacy and support.</p><button type="button" class="hk-btn" data-about>ABOUT, PRIVACY AND SOURCES</button></section>`;
    if (!(window.PSPassport && window.PSPassport.summary())) H.passport().then(P => P.load()).then(() => el && !el.hidden && render()).catch(() => {});
    if (!fx) H.js('anomalies-fx.js').then(() => el && !el.hidden && render()).catch(() => {});
  }
  const msg = t => { const m = el.querySelector('.af-msg'); if (m) m.textContent = t; };
  async function onClick(e) {
    const t = e.target;
    if (t.closest('[data-x]')) return close();
    if (t.closest('[data-dc]')) { (await H.decrypt()).open(); return; }
    const g = t.closest('[data-go]'); if (g) { go(g.dataset.go); return; }
    if (t.closest('[data-board]')) { (await H.board()).open(); return; }
    if (t.closest('[data-about]')) { (await H.about()).open(); return; }
    if (t.closest('[data-df]')) { (await H.deepfile()).open(); return; }
    if (t.closest('[data-ft]')) { (await H.fieldtest()).open(); return; }
    if (t.closest('[data-pp]')) { (await H.passport()).open(); return; }
    if (t.closest('[data-fc]')) { close(); setTimeout(() => window.__fcOpen && window.__fcOpen(), 260); return; }
    if (t.closest('[data-log]')) { (await H.signal()).log(); return; }
    const vl = t.closest('[data-vault]'); if (vl && window.__vaultOpen) { const n = +vl.dataset.vault; await (window.__vaultLoad && window.__vaultLoad()); const doc = window.PSVaultData && window.PSVaultData.docs.find(x => (x.decrypt || []).includes(n)); close(); window.__vaultOpen(doc ? { doc: doc.id } : undefined); return; }
    const cx = t.closest('[data-cx]'); if (cx) { const a = window.PSAnomalies.list.find(x => x.id === cx.dataset.cx), c = A.state.codex[a.id]; msg(`${a.name}: captured ${new Date(c.at).toLocaleDateString()} in ${WHERE[c.where] || c.where}${c.n > 1 ? ` · seen ${c.n} times` : ''}. ${a.line}`); const sec = cx.closest('.af-sec'); let sb = sec.querySelector('[data-cxshare]'); if (!sb) { sb = document.createElement('button'); sb.type = 'button'; sb.className = 'hk-btn'; sb.style.marginTop = '10px'; sec.appendChild(sb); } sb.dataset.cxshare = a.id; sb.textContent = `SHARE ${a.name.toUpperCase()}`; return; }
    const cs = t.closest('[data-cxshare]'); if (cs) { const a = window.PSAnomalies.list.find(x => x.id === cs.dataset.cxshare), fx = window.PSAnomFX; const r = await (await H.card()).share('codex', { name: a.name, tier: a.tier, line: a.line, svg: fx ? fx.svg(a, 'big') : '' }); if (r === 'copied') msg('Copied.'); return; }
    if (t.closest('[data-exp]')) { const code = await A.exportCode(), ta = el.querySelector('.af-code'); ta.hidden = false; ta.value = code; ta.select(); try { await navigator.clipboard.writeText(code); msg('Transfer code copied. Paste it into Project Signal on your other device.'); } catch { msg('Copy the code above and paste it on your other device.'); } return; }
    if (t.closest('[data-dl]')) { A.exportFile(); msg('File saved. Open the Agent File on another device and choose it under Restore.'); return; }
    if (t.closest('[data-imp]')) { try { await A.importCode(el.querySelector('.af-in').value); render(); msg('Restored and merged.'); } catch (err) { msg(err.message || 'That code did not work.'); } }
  }
  async function onChange(e) {
    const t = e.target;
    if (t.matches('input[type=file]') && t.files[0]) { try { await A.importFile(t.files[0]); render(); msg('Restored and merged from file.'); } catch (err) { msg(err.message || 'That file did not work.'); } return; }
    const k = t.dataset.pref; if (k) { A.update(s => { s.prefs = s.prefs || {}; s.prefs[k] = t.type === 'checkbox' ? t.checked : +t.value; }); try { const s = window.SignalAudio; s && s.ui && s.ui('toggleOn'); } catch {} }
  }
  function open() {
    if (!el) build(); H.css('anomalies.css'); lastFocus = document.activeElement; el.hidden = false; document.documentElement.classList.add('hk-lock');
    render(); requestAnimationFrame(() => el.classList.add('in'));
    try { const s = window.SignalAudio; s && s.ui && s.ui('dossierOpen', {}); } catch {}
    setTimeout(() => el.querySelector('.hk-x').focus({ preventScroll: true }), 60);
  }
  function close() {
    if (!el || el.hidden) return; el.classList.remove('in');
    try { const s = window.SignalAudio; s && s.ui && s.ui('dossierClose'); } catch {}
    setTimeout(() => { el.hidden = true; if (!document.querySelector('.hk-modal.in')) document.documentElement.classList.remove('hk-lock'); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }, RM() ? 0 : 260);
  }
  A.on(() => { const f = document.activeElement; if (el && !el.hidden && !(f && el.contains(f) && f.matches('input,textarea,select'))) render(); });
  window.PSAgentFile = { open, close, promote };
})();
