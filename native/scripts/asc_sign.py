#!/usr/bin/env python3
"""App Store signing for CI without a registered device (no Mac, no test iPhone needed).

Xcode's automatic signing archives with a *development* profile, which Apple only issues once a
device is registered. App Store profiles need no devices, so this script makes them directly
through the App Store Connect API, for this run only:

  setup   - new Apple Distribution certificate (key generated here, never leaves the runner),
            App Store profiles for the app and the widgets, a temporary keychain, ExportOptions.plist,
            and switches the Xcode project to manual signing with those profiles.
  cleanup - deletes this run's profiles and removes the keychain. The certificate is kept until the next
            run (Apple still checks the signature while it processes the upload), and the next run revokes
            distribution certificates older than an hour, so they never pile up (Apple allows only a few).

Uses only the standard library plus the macOS openssl/security tools. Prints no key material.
Env: ASC_KEY_ID, ASC_ISSUER_ID, TEAM_ID, BUNDLE_ID; key at build/AuthKey.p8.
"""
import base64, json, os, subprocess, sys, time, urllib.request, urllib.error, pathlib, plistlib

B = pathlib.Path('build'); B.mkdir(exist_ok=True)
STATE = B / 'signing.json'
KC = os.path.expanduser('~/Library/Keychains/ps-signing.keychain-db')
KC_PW = 'ps-' + os.urandom(8).hex()
OSSL = '/usr/bin/openssl'  # LibreSSL on macOS: its PKCS#12 defaults are what `security import` reads

def b64u(b): return base64.urlsafe_b64encode(b).rstrip(b'=').decode()

def der_to_raw(sig):
    # ECDSA DER (SEQUENCE{INTEGER r, INTEGER s}) -> 64-byte r||s for JWS
    i = 2 if sig[1] < 0x80 else 2 + (sig[1] & 0x7f)
    out = b''
    for _ in range(2):
        assert sig[i] == 2; n = sig[i + 1]; v = sig[i + 2:i + 2 + n]; i += 2 + n
        out += v.lstrip(b'\0').rjust(32, b'\0')
    return out

def token():
    now = int(time.time())
    h = b64u(json.dumps({'alg': 'ES256', 'kid': os.environ['ASC_KEY_ID'], 'typ': 'JWT'}).encode())
    c = b64u(json.dumps({'iss': os.environ['ASC_ISSUER_ID'], 'iat': now, 'exp': now + 1000, 'aud': 'appstoreconnect-v1'}).encode())
    sig = subprocess.run([OSSL, 'dgst', '-sha256', '-sign', str(B / 'AuthKey.p8')], input=(h + '.' + c).encode(), capture_output=True, check=True).stdout
    return f'{h}.{c}.{b64u(der_to_raw(sig))}'

def api(method, path, body=None):
    req = urllib.request.Request('https://api.appstoreconnect.apple.com' + path, method=method,
        data=json.dumps(body).encode() if body is not None else None,
        headers={'Authorization': 'Bearer ' + token(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            raw = r.read(); return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        detail = e.read().decode(errors='replace')[:600]
        raise SystemExit(f'::error::App Store Connect API {method} {path.split("?")[0]} -> {e.code}: {detail}')

def sh(*a, **k): return subprocess.run(list(a), check=True, **k)

def bundle_id_ref(identifier):
    r = api('GET', '/v1/bundleIds?filter[identifier]=' + identifier + '&limit=50')
    for d in r.get('data', []):
        if d['attributes']['identifier'] == identifier: return d['id']
    raise SystemExit(f'::error::Bundle ID {identifier} is not registered in Certificates, Identifiers & Profiles')

def ensure_capabilities(bid):
    have = {c['attributes'].get('capabilityType') for c in api('GET', f'/v1/bundleIds/{bid}/bundleIdCapabilities').get('data', [])}
    wanted = [('GAME_CENTER', [None, [{'key': 'GAME_CENTER_SETTING', 'options': [{'key': 'GAME_CENTER_IOS'}]}]]),
              ('ICLOUD', [[{'key': 'ICLOUD_VERSION', 'options': [{'key': 'XCODE_6'}]}], None])]
    for cap, variants in wanted:
        if cap in have: continue
        last = None
        for settings in variants:
            attrs = {'capabilityType': cap}
            if settings: attrs['settings'] = settings
            try:
                api('POST', '/v1/bundleIdCapabilities', {'data': {'type': 'bundleIdCapabilities', 'attributes': attrs,
                    'relationships': {'bundleId': {'data': {'type': 'bundleIds', 'id': bid}}}}})
                print('Capability enabled:', cap); last = None; break
            except SystemExit as e: last = e
        if last: print(f'::warning::Could not enable {cap} on the App ID: {last}')

def setup():
    team, app = os.environ['TEAM_ID'], os.environ['BUNDLE_ID']
    wid = app + '.widgets'
    # 0. retire certificates from earlier runs (this account has no Mac, so every distribution cert is CI's)
    for c in api('GET', '/v1/certificates?filter[certificateType]=DISTRIBUTION&limit=50').get('data', []):
        exp = c['attributes'].get('expirationDate', '')
        try: created = time.mktime(time.strptime(exp[:19], '%Y-%m-%dT%H:%M:%S')) - 365 * 86400
        except ValueError: continue
        if time.time() - created > 3600:  # Apple finishes processing an upload well within an hour
            api('DELETE', '/v1/certificates/' + c['id']); print('Revoked an old CI distribution certificate')
    # 0b. capabilities the app uses beyond push + App Group: Game Center and iCloud (key-value store). Idempotent.
    try: ensure_capabilities(bundle_id_ref(app))
    except SystemExit as e: print(f'::warning::Capability check skipped: {e}')
    # 1. key + CSR, generated on the runner
    # Apple Distribution certificates must be RSA 2048
    sh(OSSL, 'genrsa', '-out', str(B / 'dist.key'), '2048', capture_output=True)
    sh(OSSL, 'req', '-new', '-key', str(B / 'dist.key'), '-subj', '/CN=Project Signal CI/O=' + team, '-out', str(B / 'dist.csr'), capture_output=True)
    csr = (B / 'dist.csr').read_text()
    body = {'data': {'type': 'certificates', 'attributes': {'certificateType': 'DISTRIBUTION', 'csrContent': csr}}}
    try: cert = api('POST', '/v1/certificates', body)['data']
    except SystemExit as e:
        if '409' not in str(e): raise
        # at the limit: retire the oldest CI distribution certificate (its builds were processed long ago) and try once more
        olds = sorted(api('GET', '/v1/certificates?filter[certificateType]=DISTRIBUTION&limit=50').get('data', []), key=lambda c: c['attributes'].get('expirationDate', ''))
        if not olds: raise
        api('DELETE', '/v1/certificates/' + olds[0]['id']); print('Revoked the oldest CI distribution certificate to make room')
        cert = api('POST', '/v1/certificates', body)['data']
    state = {'cert': cert['id'], 'profiles': []}; STATE.write_text(json.dumps(state))
    (B / 'dist.cer').write_bytes(base64.b64decode(cert['attributes']['certificateContent']))
    print('Distribution certificate created for this run')
    # 2. App Store profiles (no devices needed)
    names = {}
    for ident in (app, wid):
        name = f'PS CI {ident.rsplit(".", 1)[-1]} {int(time.time())}'
        p = api('POST', '/v1/profiles', {'data': {'type': 'profiles', 'attributes': {'name': name, 'profileType': 'IOS_APP_STORE'},
            'relationships': {'bundleId': {'data': {'type': 'bundleIds', 'id': bundle_id_ref(ident)}},
                              'certificates': {'data': [{'type': 'certificates', 'id': cert['id']}]}}}})['data']
        state['profiles'].append(p['id']); STATE.write_text(json.dumps(state))
        content = base64.b64decode(p['attributes']['profileContent']); uuid = p['attributes']['uuid']
        for d in ('~/Library/MobileDevice/Provisioning Profiles', '~/Library/Developer/Xcode/UserData/Provisioning Profiles'):
            dd = pathlib.Path(os.path.expanduser(d)); dd.mkdir(parents=True, exist_ok=True); (dd / f'{uuid}.mobileprovision').write_bytes(content)
        names[ident] = name
        print('App Store profile created:', ident)
    # 3. temporary keychain with the identity
    sh(OSSL, 'x509', '-inform', 'DER', '-in', str(B / 'dist.cer'), '-out', str(B / 'dist.pem'), capture_output=True)
    p12pw = os.urandom(8).hex()
    sh(OSSL, 'pkcs12', '-export', '-inkey', str(B / 'dist.key'), '-in', str(B / 'dist.pem'), '-out', str(B / 'dist.p12'), '-passout', 'pass:' + p12pw, capture_output=True)
    subprocess.run(['security', 'delete-keychain', KC], capture_output=True)
    sh('security', 'create-keychain', '-p', KC_PW, KC)
    sh('security', 'set-keychain-settings', '-lut', '21600', KC)
    sh('security', 'unlock-keychain', '-p', KC_PW, KC)
    sh('security', 'import', str(B / 'dist.p12'), '-k', KC, '-P', p12pw, '-T', '/usr/bin/codesign', '-T', '/usr/bin/security')
    sh('security', 'set-key-partition-list', '-S', 'apple-tool:,apple:,codesign:', '-s', '-k', KC_PW, KC, capture_output=True)
    cur = subprocess.run(['security', 'list-keychains', '-d', 'user'], capture_output=True, text=True).stdout.split()
    sh('security', 'list-keychains', '-d', 'user', '-s', KC, *[c.strip('"') for c in cur])
    for f in ('dist.key', 'dist.p12', 'dist.csr'): (B / f).unlink(missing_ok=True)
    ids = subprocess.run(['security', 'find-identity', '-v', '-p', 'codesigning', KC], capture_output=True, text=True).stdout
    if 'Apple Distribution' not in ids and 'iPhone Distribution' not in ids:
        raise SystemExit('::error::Distribution identity did not import into the keychain')
    print('Signing identity ready')
    # 4. export options + project switch to manual signing
    plistlib.dump({'method': 'app-store-connect', 'destination': 'upload', 'teamID': team, 'signingStyle': 'manual',
                   'signingCertificate': 'Apple Distribution', 'provisioningProfiles': names,
                   'uploadSymbols': True, 'manageAppVersionAndBuildNumber': False}, open(B / 'ExportOptions.plist', 'wb'))
    json.dump(names, open(B / 'profiles.json', 'w'))

def cleanup():
    if STATE.exists():
        s = json.loads(STATE.read_text())
        for pid in s.get('profiles', []):
            try: api('DELETE', '/v1/profiles/' + pid)
            except SystemExit as e: print(e)
    subprocess.run(['security', 'delete-keychain', KC], capture_output=True)
    for f in ('dist.key', 'dist.p12', 'dist.csr', 'dist.cer', 'dist.pem'): (B / f).unlink(missing_ok=True)

if __name__ == '__main__':
    {'setup': setup, 'cleanup': cleanup}[sys.argv[1]]()
