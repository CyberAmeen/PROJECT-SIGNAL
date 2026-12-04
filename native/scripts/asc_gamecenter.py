#!/usr/bin/env python3
"""Create the Game Center leaderboard in App Store Connect if it isn't there (idempotent, safe to run every build).
Leaderboard: ps.decrypt.beststreak, "Best Decrypt Streak" — highest streak of consecutive Daily Decrypt solves.
Env: ASC_KEY_ID, ASC_ISSUER_ID, BUNDLE_ID; key at build/AuthKey.p8. Uses asc_sign.api()."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from asc_sign import api

LB = 'ps.decrypt.beststreak'
app = os.environ['BUNDLE_ID']
apps = api('GET', '/v1/apps?filter[bundleId]=' + app + '&limit=5').get('data', [])
app_id = next((a['id'] for a in apps if a['attributes'].get('bundleId') == app), None)
if not app_id: raise SystemExit('::warning::App record not found for ' + app)

try: detail = api('GET', f'/v1/apps/{app_id}/gameCenterDetail').get('data')
except SystemExit: detail = None
if not detail:
    detail = api('POST', '/v1/gameCenterDetails', {'data': {'type': 'gameCenterDetails',
        'relationships': {'app': {'data': {'type': 'apps', 'id': app_id}}}}})['data']
    print('Game Center enabled for the app')
gcd = detail['id']

boards = api('GET', f'/v1/gameCenterDetails/{gcd}/gameCenterLeaderboards?limit=50').get('data', [])
if any(b['attributes'].get('vendorIdentifier') == LB for b in boards):
    print('Leaderboard present:', LB); raise SystemExit(0)
lb = api('POST', '/v1/gameCenterLeaderboards', {'data': {'type': 'gameCenterLeaderboards',
    'attributes': {'referenceName': 'Best Decrypt Streak', 'vendorIdentifier': LB, 'defaultFormatter': 'INTEGER',
                   'submissionType': 'BEST_SCORE', 'scoreSortType': 'DESC'},
    'relationships': {'gameCenterDetail': {'data': {'type': 'gameCenterDetails', 'id': gcd}}}}})['data']
api('POST', '/v1/gameCenterLeaderboardLocalizations', {'data': {'type': 'gameCenterLeaderboardLocalizations',
    'attributes': {'locale': 'en-US', 'name': 'Best Decrypt Streak', 'formatterSuffix': ' days', 'formatterSuffixSingular': ' day'},
    'relationships': {'gameCenterLeaderboard': {'data': {'type': 'gameCenterLeaderboards', 'id': lb['id']}}}}})
print('Leaderboard created:', LB)
