/* PROJECT SIGNAL — SHARE CARDS (lazy; plan A3, decision D2). One canvas renderer for every result worth posting:
 * a 1080 x 1350 PNG plus a plain-text line. No emoji anywhere, no Unicode squares, no answers, no real person's image.
 *   PSShareCard.share('decrypt',  { n, rows: ['cpaac', ...], won, streak })     tile colours only, never the letters
 *   PSShareCard.share('deepfile', { n, sum, tiers: [4, -1, 2] })                tier stamps only, never the answers
 *   PSShareCard.share('verdict',  { option })                                   First Contact verdict
 *   PSShareCard.share('codex',    { name, tier, line, svg })                    an Anomaly card (a game piece, labelled)
 *   PSShareCard.share('rank',     { name, total })                              a promotion
 * Uses the system share sheet with the image attached where the device can; otherwise copies the text.
 * Returns 'shared' | 'copied' | 'cancelled' | 'text' (the caller shows the text when nothing else worked). */
(() => {
  'use strict';
  const W = 1080, H = 1350, URL_ = 'cyberameen.github.io/PROJECT-SIGNAL', LINK = 'https://cyberameen.github.io/PROJECT-SIGNAL/';
  const C = { bg0: '#07130f', bg1: '#030807', line: 'rgba(125,255,200,.35)', mint: '#7dffc8', text: '#ffffff', soft: 'rgba(214,240,228,.72)', emerald: '#22c98a', violet: '#a678ff', dim: '#22302c', ice: '#78e8ff', steel: '#9fb3c8', pink: '#ff9ed2', miss: '#ffb4c8' };
  const TIERS = [['OPEN FILE', 10, C.steel], ['RESTRICTED', 25, C.mint], ['SECRET', 50, C.ice], ['TOP SECRET', 80, '#c496ff'], ['EYES ONLY', 100, '#ffffff']];
  const RAR = { common: C.steel, uncommon: C.mint, rare: C.ice, legendary: '#ffd98a', mythic: C.pink };
  const F = (w, px, fam = 'Oxanium') => `${w} ${px}px ${fam}, 'Space Grotesk', ui-sans-serif, system-ui, sans-serif`;
  async function fonts() { try { await Promise.all([document.fonts.load(F(700, 80)), document.fonts.load(F(600, 40, "'Space Grotesk'")), document.fonts.ready]); } catch {} }
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const spaced = (c, t, x, y, sp) => { let w = 0; for (const ch of t) w += c.measureText(ch).width + sp; w -= sp; let cx = c.textAlign === 'center' ? x - w / 2 : x; const al = c.textAlign; c.textAlign = 'left'; for (const ch of t) { c.fillText(ch, cx, y); cx += c.measureText(ch).width + sp; } c.textAlign = al; return w; };
  function wrap(c, text, x, y, maxW, lh, maxLines = 4) { const words = String(text).split(/\s+/); let line = '', n = 0; for (let i = 0; i < words.length; i++) { const t = line ? line + ' ' + words[i] : words[i]; if (c.measureText(t).width > maxW && line) { if (++n === maxLines) { c.fillText(line.replace(/[.,;:]?$/, '') + '…', x, y); return y + lh; } c.fillText(line, x, y); y += lh; line = words[i]; } else line = t; } if (line) { c.fillText(line, x, y); y += lh; } return y; }
  function base(kicker) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.bg0); g.addColorStop(1, C.bg1); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = C.line; c.lineWidth = 3; rr(c, 36, 36, W - 72, H - 72, 44); c.stroke();
    c.textBaseline = 'alphabetic'; c.textAlign = 'center';
    c.fillStyle = C.mint; c.font = F(700, 30); spaced(c, 'PROJECT SIGNAL', W / 2, 132, 12);
    c.fillStyle = C.soft; c.font = F(600, 26); spaced(c, kicker, W / 2, 180, 8);
    c.fillStyle = C.soft; c.font = F(600, 28); c.fillText(URL_, W / 2, H - 92);
    return [cv, c];
  }
  const LAYOUT = {
    decrypt(d) {
      const [cv, c] = base('DAILY DECRYPT');
      c.fillStyle = C.text; c.font = F(700, 104); c.fillText(`DECRYPT #${d.n}`, W / 2, 330);
      c.fillStyle = d.won ? C.mint : C.soft; c.font = F(700, 72); c.fillText(`${d.won ? d.rows.length : 'X'}/6`, W / 2, 430);
      const L = Math.max(...d.rows.map(r => r.length), 4), gap = 14, s = Math.min(104, Math.floor((W - 240 - gap * (L - 1)) / L)), gw = L * s + (L - 1) * gap, x0 = (W - gw) / 2, y0 = 500;
      d.rows.forEach((r, j) => [...r].forEach((k, i) => { c.fillStyle = k === 'c' ? C.emerald : k === 'p' ? C.violet : C.dim; rr(c, x0 + i * (s + gap), y0 + j * (s + gap), s, s, 14); c.fill(); }));
      if (d.streak) { c.fillStyle = C.soft; c.font = F(600, 40, "'Space Grotesk'"); c.fillText(`${d.streak} day streak`, W / 2, H - 170); }
      return [cv, `PROJECT SIGNAL DECRYPT #${d.n} ${d.won ? d.rows.length : 'X'}/6${d.streak ? ` · ${d.streak} day streak` : ''}`];
    },
    deepfile(d) {
      const [cv, c] = base('DEEP FILE');
      c.fillStyle = C.text; c.font = F(700, 96); c.fillText(`DEEP FILE #${d.n}`, W / 2, 330);
      c.fillStyle = C.mint; c.font = F(700, 200); c.fillText(String(d.sum), W / 2, 580);
      c.fillStyle = C.soft; c.font = F(600, 40, "'Space Grotesk'"); c.fillText('of 300', W / 2, 650);
      d.tiers.forEach((t, i) => { const y = 740 + i * 132, T = t < 0 ? ['NOT IN THE SET', 0, C.miss] : TIERS[t]; c.strokeStyle = T[2]; c.lineWidth = 4; if (t < 0) c.setLineDash([14, 10]); rr(c, 190, y, W - 380, 100, 14); c.stroke(); c.setLineDash([]);
        c.fillStyle = T[2]; c.font = F(700, 40); c.textAlign = 'left'; spaced(c, T[0], 230, y + 64, 7); c.textAlign = 'right'; c.fillStyle = C.text; c.fillText(t < 0 ? '0' : '+' + T[1], W - 230, y + 64); c.textAlign = 'center'; });
      c.fillStyle = C.soft; c.font = F(500, 28, "'Space Grotesk'"); c.fillText('Scored by how rarely the archive references a file.', W / 2, H - 170);
      return [cv, `PROJECT SIGNAL DEEP FILE #${d.n} ${d.sum}/300 · ${d.tiers.map(t => t < 0 ? 'MISS' : TIERS[t][0]).join(' / ')}`];
    },
    verdict(d) {
      const [cv, c] = base('FIRST CONTACT');
      c.fillStyle = C.soft; c.font = F(600, 48, "'Space Grotesk'"); c.fillText('I finished First Contact.', W / 2, 400);
      c.fillStyle = C.mint; c.font = F(700, 34); spaced(c, 'MY VERDICT', W / 2, 540, 10);
      c.fillStyle = C.text; c.font = F(700, 72, "'Space Grotesk'"); wrap(c, d.option, W / 2, 660, W - 220, 92, 5);
      c.fillStyle = C.soft; c.font = F(500, 30, "'Space Grotesk'"); c.fillText('Eight short chapters. Every claim shows its source.', W / 2, H - 170);
      return [cv, `I finished First Contact on Project Signal. My verdict: ${d.option}`];
    },
    async codex(d) {
      const [cv, c] = base('ANOMALY CODEX'), col = RAR[d.tier] || C.steel;
      c.strokeStyle = col; c.lineWidth = 5; rr(c, 170, 250, W - 340, 820, 36); c.stroke();
      c.fillStyle = col; c.font = F(700, 30); spaced(c, String(d.tier || '').toUpperCase(), W / 2, 320, 10);
      if (d.svg) { try { const s = d.svg.includes('xmlns') ? d.svg : d.svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); const img = new Image(); await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace(/currentColor/g, col).replace('<svg', `<svg fill="${col}" color="${col}"`)); setTimeout(rej, 1500); }); c.drawImage(img, W / 2 - 190, 370, 380, 380); } catch {} }
      c.fillStyle = C.text; c.font = F(700, 64); wrap(c, d.name, W / 2, 850, W - 420, 72, 2);
      c.fillStyle = C.soft; c.font = F(500, 32, "'Space Grotesk'"); wrap(c, d.line, W / 2, 960, W - 440, 44, 3);
      c.fillStyle = C.soft; c.font = F(500, 28, "'Space Grotesk'"); c.fillText('A playful collectible, not evidence of anything.', W / 2, H - 170);
      return [cv, `I captured ${d.name} in the Project Signal Anomaly Codex. A collectible, not evidence.`];
    },
    rank(d) {
      const [cv, c] = base('PROMOTION');
      c.fillStyle = C.text; c.font = F(700, 110); wrap(c, d.name, W / 2, 560, W - 200, 120, 2);
      c.fillStyle = C.mint; c.font = F(700, 60); c.fillText(`CLEARANCE ${d.total}`, W / 2, 820);
      c.fillStyle = C.soft; c.font = F(500, 34, "'Space Grotesk'"); c.fillText('Earned by reading the record, one file at a time.', W / 2, 900);
      return [cv, `I made ${d.name} on Project Signal. Clearance ${d.total}.`];
    }
  };
  async function render(kind, data) { await fonts(); const [cv, text] = await LAYOUT[kind](data); return { canvas: cv, text: text + '\n' + LINK }; }
  const blobOf = cv => new Promise(res => cv.toBlob(res, 'image/png'));
  async function share(kind, data) {
    let r; try { r = await render(kind, data); } catch { return 'text'; }
    try { const s = window.SignalAudio; s && s.ui && s.ui('share'); } catch {}
    try {
      const blob = await blobOf(r.canvas), file = new File([blob], `project-signal-${kind}.png`, { type: 'image/png' });
      const native = !!(window.PSNative && window.PSNative.isNative);
      if (navigator.share && (native || (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })))) { await navigator.share({ files: [file], text: r.text }); return 'shared'; }
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text: r.text }); return 'shared'; }
    } catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
    try { await navigator.clipboard.writeText(r.text); return 'copied'; } catch { return 'text'; }
  }
  window.PSShareCard = { render, share, text: async (kind, data) => (await render(kind, data)).text };
})();
