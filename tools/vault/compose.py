import json, sys; sys.path.insert(0, '.'); import spec
P = '/home/claude/project-signal'
docs = json.load(open('vault-built.json'))
for d in docs:
  for h in d.get('hl', []): h.pop('raw', None)
import re as _re  # DECRYPT LINKS: every file lists the Daily Decrypt days drawn from it
_DEC = json.loads(_re.search(r'window.PSDecryptData=(\{.*\});', open(P + '/decrypt-data.js').read()).group(1))
for d in docs:
  dl = [p['n'] for p in _DEC['p'] if d.get('viaUrl') and p['src']['url'] == d['viaUrl']]
  if dl: d['decrypt'] = dl
  else: d.pop('decrypt', None)
INTRO = ('{N} real government records about UFOs and UAP — from the 1947 Air Force memos to the 2026 Pentagon releases. '
  'Each file shows the actual scanned pages where they are public domain, marks the key lines, and explains them in plain English: '
  'what the document says, who wrote it, how it was released, and why it matters. When a document explains or debunks a case, we say so.')
FOOTER = ('Integrity: every file here is a real document, linked to its official source. Page scans are hosted only when the document is a U.S. federal work '
  '(public domain) or an expired-copyright Australian Government record; scans come from public-domain copies on Wikimedia Commons, checked against the original. '
  'Redactions are shown exactly as released. Status badges describe the record, not a verdict on the phenomenon: OFFICIAL RECORD is a primary document; '
  'EXPLAINED means the document itself attributes the reports to known causes; UNRESOLVED means the case stayed unexplained; CONTESTED means its conclusion is publicly disputed; '
  'UNVERIFIED CLAIM means the document relays an assertion nobody confirmed.')
ARC = [
 dict(y='1947', h='"Something real": flying discs become official business',
   p=['In the summer of 1947, after pilot Kenneth Arnold’s sighting, reports of "flying discs" flooded in. The Army Air Forces asked the FBI to help, and Hoover agreed only if the Bureau got full access to anything recovered.',
      'On 8 July the Roswell story broke and was retracted within hours; the FBI’s own teletype that night describes a hexagonal object hanging from a balloon. By September, Air Materiel Command was telling Washington the phenomenon was real enough to study.'],
   docs=['twining-1947', 'fbi-1947', 'fbi-1947-2', 'fbi-1947-3', 'fbi-1947-4', 'roswell-teletype-1947', 'bb-phoenix-1947']),
 dict(y='1949', h='Sign believes, Grudge doubts',
   p=['Project Sign’s report admitted it could neither confirm nor disprove unknown aircraft. Its successor, Project Grudge, was blunt: no threat, and reports were misidentification, hysteria and hoaxes.',
      'The Air Force closed Grudge at the end of 1949. The question did not go away.'],
   docs=['sign-1949', 'grudge-1949', 'fbi-1949-6', 'bb-boise-1949', 'bb-oregon-1949', 'bb-lebec-1949']),
 dict(y='1952', h='The Washington wave and the birth of Blue Book',
   p=['In 1951–52 the investigation was rebuilt as Project Blue Book. In July 1952 radar and witnesses tracked unknown targets over the capital; the Air Force held its largest press conference since the war.',
      'Blue Book’s status reports show a programme trying to turn panic into procedure: balloon tracks, astronomers, radar operators, standard forms.'],
   docs=['pbsr1-1951', 'pbsr8-1952', 'pbsr10-1953', 'fbi-1952-10', 'bb-kent-1952']),
 dict(y='1953', h='The CIA’s panel: no threat — but manage the public',
   p=['The CIA convened five scientists under H. P. Robertson. In four days they concluded there was no evidence of a direct threat to national security.',
      'They saw a different danger: floods of reports clogging military channels. They recommended educating the public to strip UFOs of their mystery — "training and debunking."'],
   docs=['robertson-1953', 'cia-csi-1953', 'cia-strong-1953', 'cia-fcda-1953']),
 dict(y='1957–59', h='Pressure from outside — and saucers abroad',
   p=['Civilian groups pushed back. NICAP’s Donald Keyhoe pressed the CIA about the Robertson Panel; the Agency let a declassified summary out through the Air Force but asked that its own role stay hidden. APRO publicised a saucer photo the Air Force twice called a lenticular cloud.',
      'Reports now came from everywhere: attachés forwarded investigations from Uruguay, and from a mission station in Papua New Guinea came one of the most famous close-encounter accounts ever filed — dozens of witnesses who wrote that figures on a glowing object waved back.'],
   docs=['cia-keyhoe-1958', 'bb-alamogordo-1957', 'bb-uruguay-1958', 'bb-milan-1958', 'bb-kentucky-1958', 'bb-boianai-1959']),
 dict(y='1962', h='Procedure, not mystery',
   p=['By the 1960s UFO reports were a regulation: AFR 200-2 told every base what to record and what to check first.',
      'Thousands of reports were explained as aircraft, balloons, satellites and stars. A small residue stayed unidentified.'],
   docs=['afr200-2-1962', 'bluebook-1966', 'bb-argentina-1962']),
 dict(y='1964–66', h='Socorro, Exeter, swamp gas — and Congress',
   p=['A policeman in Socorro reported a landed craft and left Blue Book stumped. Police officers in Exeter saw lights the Air Force could not explain. In Michigan, the "swamp gas" explanation became a national joke.',
      'In April 1966 the House Armed Services Committee held the first congressional hearing on UFOs, and the Air Force agreed to an independent university study.'],
   docs=['socorro-1964', 'exeter-1965', 'bb-cambridge-1964', 'bb-michigan-1966', 'bb-minnesota-1966', 'hasc-1966']),
 dict(y='1967', h='Quiet help for the Condon study',
   p=['As the University of Colorado study began, the CIA’s photo interpreters measured UFO pictures for the Air Force — and briefed Edward Condon himself, on condition that the help was never identified as CIA work.',
      'In Australia the RAAF wrote its own rules: check with the weather bureau, air traffic control and the observatory first. Most reports, there as here, dissolved into reflections, rockets and planets.'],
   docs=['cia-npic-photo-1967', 'cia-condon-1967', 'au-554-1967', 'bb-colorado-1967']),
 dict(y='1969', h='Condon’s verdict and the end of Blue Book',
   p=['The University of Colorado study concluded that UFO research had added nothing to science in 21 years. Critics said its own case studies told a more open story.',
      'On 17 December 1969 the Air Force ended Blue Book: 12,618 reports, 701 unidentified, and — it said — no threat and no evidence of extraterrestrial vehicles.'],
   docs=['mcdonald-1968', 'condon-1969', 'bluebook-end-1969', 'usaf-summary-1969']),
 dict(y='1970s–80s', h='The files come out through FOIA',
   p=['With no official programme, the story moved into freedom-of-information requests. The 1950 Hottel memo, the 1976 Tehran intercept report and the 1981 Rendlesham "Halt memo" all reached the public this way.',
      'Each shows the same thing: when military witnesses reported something strange, the paperwork existed — and often ended without an answer.'],
   docs=['hottel-1950', 'au-jib-1970', 'tehran-1976', 'cia-sri-1977', 'fbi-af-1977', 'halt-1981']),
 dict(y='1994–97', h='Explaining Roswell — and admitting a cover story',
   p=['The Air Force traced the Roswell debris to Project Mogul, a classified balloon programme, and in 1997 said the "alien bodies" were most likely test dummies.',
      'The same year, a CIA history admitted that secret U-2 and later OXCART flights accounted for over half of UFO reports from the late 1950s through the 1960s — and that officials had misled the public to protect them.'],
   docs=['caseclosed-1997', 'cia-haines-1997']),
 dict(y='2017–23', h='Videos, a task force, and a new name: UAP',
   p=['Navy cockpit videos leaked in 2007 and 2017 were officially released in 2020. In 2021 the intelligence community told Congress that of 144 military reports it could explain one.',
      'Reporting grew, AARO was created, NASA studied the data problem, and in 2023 Congress heard sworn testimony and considered a sweeping disclosure law.'],
   docs=['navy-videos-2020', 'odni-2021', 'odni-2022', 'aaro-fy2023', 'aaro-trends-2023', 'nasa-2023', 'disclosure-act-2023']),
 dict(y='2024–26', h='No evidence — and the biggest release ever',
   p=['AARO’s historical review found no evidence that any government investigation had confirmed extraterrestrial technology, and no evidence for hidden recovery programmes.',
      'In May 2026 the Pentagon began posting hundreds of files and videos at WAR.GOV/UFO, inviting the public to judge for themselves. The record is more open than ever; the answers are still in the data.'],
   docs=['aaro-hrr-2024', 'pursue-2026']),
]
import re
MON = {m: i for i, m in enumerate(['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'], 1)}
for d in docs:
  m = re.search(r'(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)', d['written'].lower()); d['sort'] = d['year'] * 100 + (MON[m.group(1)] if m else 13)
NUM = ['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty','Twenty-one','Twenty-two','Twenty-three','Twenty-four','Twenty-five','Twenty-six','Twenty-seven','Twenty-eight','Twenty-nine','Thirty','Thirty-one','Thirty-two','Thirty-three','Thirty-four','Thirty-five','Thirty-six','Thirty-seven','Thirty-eight','Thirty-nine','Forty','Forty-one','Forty-two']
def words(n):
  U=['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen']; T=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety']
  return U[n] if n<20 else T[n//10]+('' if n%10==0 else '-'+U[n%10].lower())
INTRO = INTRO.replace('{N}', words(len(docs)))
out = dict(v=1, intro=INTRO, footer=FOOTER, drawers=spec.DRAWERS, docs=docs, arc=ARC)
js = '/* PROJECT SIGNAL — THE VAULT data. Real government documents only; generated by tools/vault/compose.py. */\nwindow.PSVaultData=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(P + '/vault-data.js', 'w').write(js); print(len(js) // 1024, 'KB', len(docs), 'docs')
