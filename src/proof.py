"""Editorial control for individual genealogical claims. No automatic scoring."""
from datetime import date
from hashlib import sha256
import json
import re

TESTS = {"search", "citations", "correlation", "conflicts", "conclusion"}
DETAILS = ("locator", "relationshipEvidence", "deathEvidence", "conflicts")


def check(test, message):
    if not test:
        raise ValueError("Evidence review: " + message)


def digest(case, sources, proposal=None):
    """An approval is specific to the conclusion, evidence and proposed record."""
    body = json.dumps([case, sources, proposal], ensure_ascii=False, sort_keys=True,
                      separators=(",", ":"), allow_nan=False)
    return sha256(body.encode()).hexdigest()


def bilingual(pair):
    return (isinstance(pair, list) and len(pair) == 2
            and all(isinstance(s, str) and s.strip() for s in pair)
            and re.search("[A-Za-z]", pair[0]) and re.search("[ء-ي]", pair[1]))


def validate_reviews(cases, approvals, archive, people, scans, proposals=(), records=()):
    catalogue = {r["key"]:r for r in records if r.get("key")}
    check(len(catalogue) == sum(bool(r.get("key")) for r in records), "duplicate record key")
    index = {x['id']: x for x in archive}
    additions = {p["id"]: p for p in proposals}
    keys, approved, links, events = set(), set(), set(), set()
    for c in cases:
        key = c["key"]
        check(re.fullmatch("[a-z][a-z0-9-]*", key) and key not in keys, "duplicate or unsafe key")
        keys.add(key)
        check(c["status"] in ("supported", "open", "conflict", "rejected", "proved"), key)
        check(c["kind"] in ("parentage", "identity", "event", "reading", "lineage"), key)
        for field in ("question", "search", "analysis", "conflicts", "conclusion", "next"):
            check(bilingual(c.get(field)), key + " missing " + field)
        person = c.get('subject')
        check(not person or person in people, key + " unknown person")
        if 'relation' in c:
            child, parent = c['relation']
            check(c['kind'] == 'parentage' and child != parent and parent in people
                  and child in people and people[child].get('parent') == parent
                  and child not in links and c['status'] in ('supported','proved'),
                  key + " does not describe a unique recorded parent link")
            links.add(child)
            person = child
        else:
            check(c['kind'] != 'parentage', key + " missing parent link")
        if 'event' in c:
            field = c['event']
            check(c['kind'] == 'event' and person and (field == 'death' or (
                  field in ('born', 'died') and c.get('year')
                  and str(people[person].get(field)) == str(c['year']))),
                  key + ' unmatched event')
        evidence, used = [], set()
        inspected = False
        check(c.get('sources'), key + " missing citations")
        for s in c['sources']:
            check(bilingual(s.get('observation')) and s.get("origin", "").strip(), key + " missing source analysis")
            check(s.get('form') in ('original','derivative','authored')
                  and s.get('information') in ('primary','secondary','unknown')
                  and s.get('evidence') in ('direct','indirect','negative','context'), key + " unclassified evidence")
            check(len({'page','archive'} & s.keys()) == 1, key + " missing or ambiguous locator")
            if 'archive' in s:
                ref = s['archive']
                check(ref in index, key + " missing archive row " + ref)
                row = index[ref]
                evidence.append(row)
                usable = row['level'] == 'checked' and not row.get('rejected')
            else:
                ref = str(s['page'])
                check(ref in scans, key + ' missing book page ' + ref)
                evidence.append(sha256(scans[ref].encode()).hexdigest())
                usable = True
            check(ref not in used, key + ' repeated citation ' + ref)
            used.add(ref)
            inspected |= usable and s['evidence'] != 'context'
        if 'passage' in c:
            check(c['kind'] == 'reading' and c['passage'] in index and c['passage'] in used
                  and index[c['passage']]['level'] == 'checked', key + ' unchecked passage')
        if 'record' in c:
            record = catalogue.get(c['record'])
            check(c['kind'] == 'identity' and record and person and person in record['ids'],
                  key + ' unmatched record')
            evidence.append(record)
        if c['status'] == 'proved':
            check(inspected, key + " requires inspected evidence")
            check(c.get('unresolved') is False, key + " unresolved material conflicts")
            review = approvals.get(key, {})
            check(review.get('reviewer') == 'momaa-msft', key + " requires maintainer review")
            signed = date.fromisoformat(review['date'])
            check(signed <= date.today() and signed.isoformat() == review['date'], key + " invalid date")
            check(set(review.get('tests', [])) == TESTS, key + " incomplete review")
            expected = digest(c, evidence, additions.get(person))
            check(review.get('digest') == expected, key + ' stale or missing review digest. Expected ' + expected)
            approved.add(key)
            if 'event' in c:
                events.add((person, c['event']))
    check(approved == set(approvals), "unused or outdated approvals")
    accepted = {c['relation'][0] for c in cases if 'relation' in c and c['key'] in approved}
    for pid, p in additions.items():
        check(all(p.get(k) for k in DETAILS), pid + " incomplete proposal")
        check((pid, "death") in events, pid + " death needs review even without a year")
        check(pid in accepted, pid + " proposed parentage needs review")
        for key in ('born','died'):
            check(key not in p or (pid, key) in events, pid + " proposed year needs review")
    return cases

def fingerprint(obj):
    return sha256(json.dumps(obj, sort_keys=True, ensure_ascii=False,
                             separators=(',', ':')).encode()).hexdigest()


def prior_claims(people, records, archive):
    """Snapshot of inherited assertions. Never regenerate it during a build."""
    baseline = {"people": {}, "records": [], "passages": {}}
    for p in people.values():
        baseline['people'][p['id']] = {
            k: p[k] for k in ('parent','relatedTo','relationship','born','died') if p.get(k)
        }
    for r in records:
        if r.get('ids'):
            baseline['records'].append(record_digest(r))
    for r in archive:
        if r['level'] == 'checked':
            baseline['passages'][r['id']] = fingerprint(r)
    return baseline


def record_digest(r):
    return fingerprint({k:v for k,v in r.items() if k != 'index'})


def enforce_changes(prior, cases, people, records, archive, proposals=()):
    """Keep edits in the core data files subject to the same checks as proposals."""
    submitted = {p['id'] for p in proposals}
    established = [c for c in cases if c['status'] == 'proved']
    parents = {tuple(c['relation']) for c in established if 'relation' in c}
    events = {(c['subject'], c['event']) for c in established if c.get('event')}
    readings = {c['passage'] for c in established if c.get('passage')}
    decisions = {(c['record'], c['subject']) for c in established if c.get('record')}
    inherited = set(prior['records'])
    for pid, p in people.items():
        old = prior['people'].get(pid, {})
        if pid not in prior['people']:
            check(pid in submitted and p.get('contribution') and p.get('parent') and (pid,'death') in events,
                  pid + ' needs a reviewed proposal and evidence of death')
        if p.get('parent') and old.get('parent') != p['parent']:
            check((pid, p['parent']) in parents, pid + ' unreviewed parent change')
        for k in ('born','died'):
            if p.get(k) and p[k] != old.get(k):
                check((pid,k) in events, pid + ' unreviewed ' + k)
        for k in ('relatedTo','relationship'):
            if p.get(k):
                check(p[k] == old.get(k), pid + ' new collateral link requires separate review')
    for r in records:
        if r.get('ids') and record_digest(r) not in inherited:
            check(r.get('key') and all((r['key'], pid) in decisions for pid in r['ids']),
                  'uncleared record association, keep as an unlinked lead')
    for r in archive:
        if r['level'] == 'checked' and prior['passages'].get(r['id']) != fingerprint(r):
            check(r['id'] in readings, r['id'] + ' passage needs a checked transcription')

