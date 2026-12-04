import assert from 'node:assert/strict';
const { __test: T } = await import('../src/worker.js');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// links
ok(T.unwrapLink('http://www.bing.com/news/apiclick.aspx?ref=FexRss&url=https%3a%2f%2fwww.msn.com%2fen-in%2fnews%2fx&c=1') === 'https://www.msn.com/en-in/news/x', 'bing unwrap');
ok(T.unwrapLink('http://example.com/a') === null, 'reject http');
// relevance
const ev = t => T.evaluate({ title: t, description: '', credibility: { tier: 'web' } });
ok(!ev('NASA UFO videos unlocked from obscure 1996 PS1 game').accepted, 'drop PS1');
ok(!ev('Where to find GTA 6\'s UFO and alien').accepted, 'drop GTA');
ok(!ev('Arturia MicroBrute UFO: the raw-sounding analog mono synth').accepted, 'drop synth');
ok(!ev('Imagine 2026 Review: OUT THERE Is A Mild-Mannered UFO Mystery').accepted, 'drop review');
// v5.4: names, tickers, conflict, film, game, social spam
for (const t of ['UFO Moviez Expects 90 Million Footfalls in December as KING and Avengers: Doomsday Lead India\'s Biggest Release Month',
  'Skyline Festival Reveals 2027 Lineup: Chloé Caillet, Joy Orbison b2b Ben UFO & More', 'UFO Ghana calls on government to take full responsibility for death of nurse',
  'Alien Metals (LSE:UFO) Reports Silver Assays at Elizabeth Hill This Month', 'PTC (PTC) Insider Sale: EVP, Chief Legal Officer VON STAATS AARO',
  'Explosion of unidentified object injures elderly man in Kharkiv region', "'Disclosure Day' brings Spielberg back to alien life, with mixed results",
  'Reddit User Extracts 90 Hidden UFO Videos From Game', 'The Search for Alien Life: Are We Missing Something? #shortvideo #short',
  'UAP EP 245 UFO Files #8', '[Summary Edition #2_044] Reading DoD-Released UFO-Related Files with AI', 'New Episode Alert: Pentagon 1650 MPH UFO Radar All our links: x'])
  ok(!ev(t).accepted, 'drop: ' + t.slice(0, 40));
for (const t of ['Pentagon releases eighth batch of UFO files with new videos: What to know', 'Did We Just See A UFO On Live TV During Browns-Raiders SNF Game? [VIDEO]',
  'Congress demands Pentagon release six withheld UFO files', 'Mystery as eerie lights over Ipswich spark UFO theories from baffled locals'])
  ok(ev(t).accepted, 'keep: ' + t.slice(0, 40));
ok(ev('Pentagon releases declassified UFO files from various federal agencies').accepted, 'keep files');
ok(ev('Former Air Force member describes missing time and a UFO encounter').accepted, 'keep encounter');
ok(ev('Inside the Wright-Patterson Drone Mystery: Radio Disruptions, Synchronized Maneuvers').accepted, 'keep drone mystery');
ok(ev('Senate hearing: whistleblower testifies on UAP crash retrieval program').accepted, 'keep hearing');
ok(!ev('Aaro Laakso — 2026 Stats').accepted, 'drop sports name Aaro');
ok(ev('AARO director briefs lawmakers on new UAP cases').accepted, 'keep AARO acronym');
ok(!ev('Unidentified drone enters Latvian airspace: military launches interceptor UAV').accepted, 'drop war drone');
ok(ev('Is The Truth Out There? Trump-Backed UFO Panel Just Revealed What It Knows').accepted, 'keep UFO panel');
ok(ev('A $22 Million Pentagon UFO Program Had a Bunker Plan Straight Out of a Spy Movie').accepted, 'keep pentagon program despite movie');
ok(!ev('Disclosure Day is Spielberg\'s most eerily plausible sci-fi movie yet').accepted, 'drop movie');
ok(!ev('Latvia sent drones into the sky due to an unidentified drone').accepted, 'drop baltic drone');
// credibility
const cr = (o, u = 'https://news.example/x') => T.credibility({ tier: 'web' }, o, u).tier;
ok(cr('Reuters') === 'press' && cr('BBC') === 'press' && cr('The Print on MSN') === 'press', 'press');
ok(cr('Daily Mail') === 'tabloid' && cr('New York Post') === 'tabloid', 'tabloid');
ok(cr('Liberation Times') === 'specialist' && cr('The Debrief') === 'specialist', 'specialist');
ok(cr('Some Blog', 'https://www.defense.gov/News/x') === 'official', 'official host');
ok(cr('Howl.Link') === 'web', 'unknown → web');
// reddit picking
const now = Date.parse('2026-11-27T16:00:00Z'), h = s => (now / 1000) - s * 3600;
const post = (o) => ({ data: { id: Math.random().toString(36).slice(2), subreddit: 'UFOs', title: 'Strange triangle of lights filmed over Phoenix tonight', score: 500, num_comments: 40, created_utc: h(3), permalink: '/r/UFOs/comments/abc/x/', thumbnail: 'https://b.thumbs.redditmedia.com/abc.jpg', ...o } });
const picks = T.pickRedditPosts([
  { sub: 'UFOs', min: 150, children: [post({ score: 900 }), post({ score: 800, over_18: true }), post({ score: 700, removed_by_category: 'moderator' }), post({ score: 650, link_flair_text: 'Meme' }), post({ score: 600, created_utc: h(40) }), post({ score: 120 }), post({ score: 550, thumbnail: 'https://i.imgur.com/x.jpg' }), post({ score: 540 })] },
  { sub: 'aliens', min: 60, children: [post({ subreddit: 'aliens', score: 300, author: '[deleted]' }), post({ subreddit: 'aliens', score: 200, title: 'lol' }), post({ subreddit: 'aliens', score: 90 })] }
], now);
ok(picks.length === 3, 'three picks'); ok(picks.filter(p => p.subreddit === 'r/UFOs').length === 2, 'max 2 per sub');
ok(picks[0].upvotes === 900 && picks.every(p => p.upvotes !== 800 && p.upvotes !== 700 && p.upvotes !== 650 && p.upvotes !== 600 && p.upvotes !== 120), 'filters nsfw/removed/meme/old/low');
ok(picks.find(p => p.upvotes === 550).thumbnail === null, 'non-reddit thumbnail dropped (never rehost/hotlink others)');
ok(picks.some(p => p.subreddit === 'r/aliens' && p.upvotes === 90), 'aliens pick respects its own threshold');
// health: ok → warming → failing over 24h
const src = T.SOURCES.find(s => s.id === 'dod-news'); const t0 = Date.parse('2026-11-27T00:00:00Z');
let hs = T.health(null, t0, { raw: 40, count: 0 });
ok(T.statusOf(src, hs, t0 + 3600e3).status === 'warming', 'warming first day');
ok(T.statusOf(src, hs, t0 + 25 * 3600e3).status === 'failing', 'failing after 24h of zero');
hs = T.health(hs, t0 + 26 * 3600e3, { raw: 40, count: 2 });
ok(T.statusOf(src, hs, t0 + 26 * 3600e3).status === 'ok', 'ok once relevant');
ok(T.statusOf(src, hs, t0 + 51 * 3600e3).status === 'failing', 'failing again after 24h with nothing new');
let he = T.health(null, t0, { error: 'HTTP 403' });
ok(T.statusOf(src, he, t0).status === 'retrying', 'first error → retrying'); he = T.health(he, t0 + 1, { error: 'HTTP 403' });
ok(T.statusOf(src, he, t0).status === 'failing' && T.statusOf(src, he, t0).error === 'HTTP 403', 'repeated error → failing with reason');
// reddit community(): OAuth flow, stored once per day, no refetch
const store = new Map(), kv = { get: async (k, t) => store.has(k) ? JSON.parse(store.get(k)) : null, put: async (k, v) => store.set(k, v) };
let fetches = [];
globalThis.fetch = async (u, o = {}) => { fetches.push(String(u));
  if (/access_token/.test(u)) { ok(/^Basic /.test(o.headers.Authorization) && o.body === 'grant_type=client_credentials', 'client-credentials grant'); return Response.json({ access_token: 'tkn' }); }
  if (/oauth\.reddit\.com\/r\/(UFOs|aliens)\/top/.test(u)) { ok(o.headers.Authorization === 'Bearer tkn', 'bearer token used'); return Response.json({ data: { children: [post({ score: 400 })] } }); }
  return new Response('no', { status: 404 }); };
const env = { REDDIT_CLIENT_ID: 'id', REDDIT_CLIENT_SECRET: 'sec' }, keys = T.keysFor({});
const r1 = await T.community(env, kv, keys, now); ok(r1.status.ok && r1.state.posts.length >= 1, 'reddit daily ok');
fetches = []; const r2 = await T.community(env, kv, keys, now + 3600e3); ok(fetches.length === 0 && r2.status.ok, 'no refetch same day');
const r0 = await T.community({}, kv, keys, now); ok(r0.status.status === 'not-configured', 'not configured without secrets');
// Google relay: fresh delivery parses, stale delivery reports why
{ const src = T.SOURCES.find(s => s.id === 'gn-ufo-uap'); const now0 = Date.parse('2026-11-27T19:00:00Z');
  const xml = '<rss><channel><item><title>Pentagon releases new UAP files - Reuters</title><link>https://www.reuters.com/x</link><pubDate>Thu, 27 Nov 2026 12:00:00 GMT</pubDate></item></channel></rss>';
  const mk = at => ({ get: async () => ({ fetchedAt: at, xml }) });
  const got = await T.fetchSource(src, now0, [], mk('2026-11-27T18:40:00Z')); ok(got.stories.length === 1 && got.stories[0].outlet === 'Reuters', 'relay parses');
  let err = ''; try { await T.fetchSource(src, now0, [], mk('2026-11-27T12:00:00Z')); } catch (e) { err = e.message; } ok(/stale/.test(err), 'stale relay is an error');
  err = ''; try { await T.fetchSource(src, now0, [], { get: async () => null }); } catch (e) { err = e.message; } ok(/not delivered/.test(err), 'missing relay is an error'); }
console.log('unit tests passed:', n);

// v5.4 Video of the Day
{
  const now = Date.parse('2026-12-03T20:00:00Z');
  const entry = (id, title, ago, views) => `<entry><yt:videoId>${id}</yt:videoId><title>${title}</title><published>${new Date(now - ago * 3600e3).toISOString()}</published><media:group><media:description>d</media:description><media:community><media:statistics views="${views}"/></media:community></media:group></entry>`;
  const xml = '<feed>' + entry('aaaaaaaaaaa', 'Pentagon releases new UFO files &amp; radar video', 5, 9000) + entry('bbbbbbbbbbb', 'Weather update: storm hits Chicago', 2, 50000)
    + entry('ccccccccccc', 'Former Air Force member describes UFO encounter | Reality Check', 30, 120000) + entry('ddddddddddd', 'UFO sighting footage from 2019 revisited', 24 * 8, 999999) + '</feed>';
  const vids = T.parseYtFeed(xml, { name: 'NewsNation', handle: 'newsnationtv' });
  ok(vids.length === 4 && vids[0].title.includes('&') && vids[0].url === 'https://www.youtube.com/watch?v=aaaaaaaaaaa', 'parse yt feed');
  const pick = T.pickVideo(vids, now);
  ok(pick && pick.id === 'aaaaaaaaaaa', 'pick: newest on-topic video');
  ok(T.pickVideo(vids.filter(v => v.id === 'bbbbbbbbbbb'), now) === null, 'no off-topic pick');
  // daily rotation: same day keeps the pick; next day takes the newest one not shown before
  const prev = { day: '2026-12-03', video: vids[0], history: ['aaaaaaaaaaa'] };
  ok(T.pickVideo(vids, now, prev).id === 'aaaaaaaaaaa', 'same day keeps pick');
  const tomorrow = now + 24 * 3600e3;
  ok(T.pickVideo(vids, tomorrow, prev).id === 'ccccccccccc', 'next day rotates to an unseen video');
  ok(T.pickVideo(vids, tomorrow, { day: '2026-12-03', video: vids[0], history: ['aaaaaaaaaaa', 'ccccccccccc', 'ddddddddddd'] }), 'all seen still yields a video');
  // a UAP-only show skips the headline test; general channels do not
  const show = T.parseYtFeed('<feed>' + entry('eeeeeeeeeee', 'Scientist describes a giant golden orb', 3, 10) + '</feed>', { name: 'Reality Check' });
  ok(T.pickVideo(show, now) === null, 'general channel: off-headline title rejected');
  ok(T.pickVideo(show.map(v => ({ ...v, onTopic: true })), now).id === 'eeeeeeeeeee', 'on-topic show accepted');
  ok(T.pickVideo(T.parseYtFeed('<feed>' + entry('fffffffffff', 'UFO clip #shorts', 1, 10) + '</feed>', { name: 'x' }), now) === null, 'shorts skipped');
  console.log('video tests passed');
}

// v5.5 Gold Signal v2: most recent, kept until replaced
{
  const now = Date.parse('2026-12-04T18:00:00Z'), iso = h => new Date(now - h * 3600e3).toISOString();
  const mk = (id, title, outlet, tier, url, h = 3) => ({ id, title, outlet, source: outlet, url, date: iso(h), credibility: { tier }, clusterId: 'c1' });
  const members = [
    mk('a', 'Pentagon releases ninth batch of declassified UAP files', 'Reuters', 'press', 'https://r.test/a'),
    mk('b', 'Pentagon releases ninth batch of UFO files with new videos', 'AP News', 'press', 'https://ap.test/b'),
    mk('c', 'Ninth tranche of UAP records published by Department of War', 'The Debrief', 'specialist', 'https://d.test/c')
  ];
  const cl = { id: 'c1', title: members[0].title, url: members[0].url, leadOutlet: 'Reuters', description: 'New files.', count: 3, newest: iso(3),
    outlets: members.map(m => ({ name: m.outlet, url: m.url, tier: m.credibility.tier })) };
  const log = T.GOLD_SEED.slice();
  const g = T.pickGold(members, [cl], log, now);
  ok(g && g.kind === 'official' && g.sources.length === 3, 'gold: official release covered by 3 outlets qualifies');
  ok(T.pickGold(members.slice(0, 2), [{ ...cl, count: 2, outlets: cl.outlets.slice(0, 2) }], log, now) === null, 'gold: 2 outlets is not enough for an official route');
  ok(T.pickGold(members, [cl], [g, ...log], now + 3600e3) === null, 'gold: cooldown and no re-issue of the same event');
  const weak = [mk('w', 'Man says he saw a UFO over his farm', 'Daily Star', 'tabloid', 'https://ds.test/w')];
  ok(T.pickGold(weak, [{ ...cl, title: weak[0].title, url: weak[0].url, count: 1, outlets: [{ name: 'Daily Star', url: weak[0].url, tier: 'tabloid' }] }], log, now) === null, 'gold: a single tabloid sighting never qualifies');
  const v = T.goldView(log, now);
  ok(v.gold.id === 'g-2026-11-20-pursue8' && v.gold.ageDays === 13 && v.gold.isNew === false && v.goldArchive.length === 8, 'gold: seeded latest shows its honest age, never NEW');
  ok(T.freshGold({ gold: v.gold }, now) === null, 'gold: seeded entries never push');
  const v2 = T.goldView([g, ...log], now + 3600e3);
  ok(v2.gold.isNew && T.freshGold({ gold: v2.gold }, now + 3600e3).day === g.id, 'gold: a new one is NEW for 48h and pushes once');
  ok(T.goldView([g], now + 49 * 3600e3).gold.isNew === false, 'gold: NEW tag ends after 48 hours');
  console.log('gold tests passed');
}
