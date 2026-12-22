"""Recount published samples. Print only aggregates, keep source pages in memory."""
import argparse
from html import unescape
import json
from pathlib import Path
import re
import time
import unicodedata
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
INDEX = json.loads((ROOT / 'data/country-index.json').read_text(encoding='utf-8'))
REG = {c['code']: c['register'] for c in INDEX['countries'] if 'register' in c}


def normalize(text):
    return ''.join(c for c in unicodedata.normalize('NFD', unescape(text).upper())
                   if not unicodedata.combining(c)).strip()


def fetch(url):
    with urlopen(url, timeout=90) as response:
        return response.read().decode('utf-8')


def tunisia(copies):
    from lxml import html
    matched = set()
    totals = set()
    for page in (76, 77, 78):
        url = REG['TN']['url'].rsplit('/', 1)[0] + f'/{page}'
        data = ((copies / f'p{page}.raw').read_text(encoding='utf-8')
                if copies else fetch(url))
        doc = html.fromstring(data)
        for item in doc.xpath('//script|//style'):
            item.drop_tree()
        text = ' '.join(' '.join(doc.itertext()).split())
        count = re.search(r'([0-9 ]{1,7}) Membres actifs PP', text)
        cards = doc.xpath('//div[contains(@class,"ann-body")]/..')
        if not count or len(cards) != 12:
            raise ValueError('Check the current directory format and pagination')
        totals.add(int(count[1].replace(' ', '')))
        for card in cards:
            heading = normalize(card.xpath('.//h4')[0].text_content())
            if heading.endswith(' MAALEJ'):
                if (page != 77 or card.xpath('.//p')[0].text_content().strip() != 'Expert-comptable'
                        or card.xpath('.//span')[0].text_content().strip() != 'Inscrit'):
                    raise ValueError('Review the surname block, profession and status')
                matched.add(heading)
        if not copies:
            time.sleep(1)
    if len(totals) != 1 or not matched:
        raise ValueError('Locate the surname in the current edition')
    return len(matched), totals.pop()


def saudi_arabia():
    total = matches = 0
    for page in range(1, 90):
        text = fetch(REG['SA']['url'].replace('page=86',f'page={page}'))
        headings = re.findall(r'<div class="student-details">.*?<h4[^>]*>(.*?)</h4>', text, re.S)
        if (len(headings) != (16 if page < 89 else 5)
                or len(re.findall(r'Graduation Year:\s*2012',text)) != len(headings)):
            raise ValueError(f'Check the class year and pagination at page {page}')
        matches += sum(normalize(name.split(',')[0]) == 'MAALEJ' for name in headings)
        total += len(headings)
        time.sleep(0.6)
    return matches, total


def france():
    metadata = json.loads(fetch('https://www.data.gouv.fr/api/1/datasets/fichier-des-personnes-decedees/'))
    files = {f['title']:f for f in metadata['resources']}
    keys = (b'MAALEJ*', 'MAÂLEJ*'.encode(), 'MAÂLEJ*'.encode('latin1'))
    total = matches = 0
    for year in range(2021, 2026):
        ref = files[f'deces-{year}.txt']
        size = 0
        with urlopen(ref['url'], timeout=150) as rows:
            for row in rows:
                size += len(row)
                total += 1
                matches += row.startswith(keys)
        if size != ref['filesize']:
            raise ValueError(f'Incomplete download for {year}')
    return matches, total


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('country', choices=['TN','SA','FR'])
    parser.add_argument('--directory', type=Path, help='Saved OECT pages p76.raw to p78.raw')
    args = parser.parse_args()
    if args.directory and args.country != 'TN':
        parser.error('Local copies are supported only for TN')
    run = {'TN': lambda: tunisia(args.directory), 'SA': saudi_arabia, 'FR': france}
    ref = REG[args.country]
    found = run[args.country]()
    print(args.country, *found, sep=' / ')
    if found != (ref['hits'], ref['size']):
        raise SystemExit('The current result differs from the published snapshot. Review before updating.')
