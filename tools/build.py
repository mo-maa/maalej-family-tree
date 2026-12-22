"""Rebuild the public viewer using an already published content bundle."""
import argparse
import json
from hashlib import sha256
from pathlib import Path
import re
import shutil
from urllib.request import urlopen, Request

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://maalejfamily.themaalej.chatgpt.site/"
def read(file):
    return file.read_text(encoding="utf-8")
def load(file):
    return json.loads(read(file))
def encode(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('</', r'<\/')
def block(text, key):
    return text.split('id="' + key + '">', 1)[1].split('</script>', 1)[0]
def build(path):
    if path:
        page = read(path)
    else:
        with urlopen(Request(SITE,headers={'Accept':'text/html'}),timeout=65) as response:
            page = response.read(25*1024*1024).decode('utf-8')
    if 'id="records">' not in page or 'id="privateLine">' in page:
        raise SystemExit("Provide the published HTML with --base /path/to/index.html")
    raw = block(page, 'records')
    records = json.loads(raw)
    if not records.get('publicEdition'):
        raise SystemExit("Only the public edition can serve as a content bundle.")
    # CSS artwork and fonts come from the published edition. Preserve their notices.
    prior = page.split('<style>',1)[1].split('</style>',1)[0]
    fonts = prior.split('*{box-sizing:',1)[0]
    backdrop = re.search(r"url\('(data:image/png;base64,[^']+)'\)",prior)[1]
    flag = re.search(r"url\('(data:image/svg\+xml;base64,[^']+)'\)",prior)[1]
    src = ROOT/'src'
    order = load(src/'order.json')
    styles = ''.join(read(src/name) for name in order['styles'])
    styles = fonts+styles.replace('@medina',backdrop).replace('@sfaxFlag',flag)
    code = '\n'.join(read(src/name) for name in order['scripts'])
    page = page.replace('<style>'+prior+'</style>', '<style>'+styles+'</style>',1)
    start, oldcode = page.rsplit('<script>',1)
    end = oldcode.split('\ninit();</script>',1)[1]
    page = start+'<script>'+code+'\ninit();</script>'+end
    data = ROOT/'data'
    geo = load(data/'country-index.json')
    geo['map'] = load(data/'world-map.json')
    geo['records'] = load(data/'country-records.json')
    for i, label in enumerate(geo['peopleKeys']):
        card = records['notables'][i]
        if card['en']+'|'+card['role'] != label:
            raise SystemExit("Directory order changed. Reconcile country-index.json first.")
    for i, place in enumerate(geo['siteKeys']):
        if records['places'][i]['name'] != place:
            raise SystemExit("Archive places changed. Check the place links.")
    countries = {x['code'] for x in geo['countries']}
    for item in geo['records']:
        if item['country'] not in countries or not item['url'].startswith("https://"):
            raise SystemExit("Check the country or URL for "+item['name'])
    records['geography'] = geo
    page = page.replace(raw,encode(records),1)
    out=ROOT/'dist'
    out.mkdir(exist_ok=True)
    # Only use a content-addressed archive from the public site or its mirror.
    archive = re.search(r'id="pageArchive" data-file="(archive-([0-9a-f]{16})\.json)"',page)
    if archive:
        name, expected = archive.groups()
        local = path and path.parent/name
        if local and local.is_file():
            data_bytes = local.read_bytes()
        else:
            with urlopen(Request(SITE+name),timeout=65) as response:
                data_bytes = response.read(40*1024*1024)
        if sha256(data_bytes).hexdigest()[:16] != expected:
            raise SystemExit("The search archive does not match this edition.")
        (out/name).write_bytes(data_bytes)
    # A locally mirrored public edition also works without the remote host.
    if path and (path.parent/'media').is_dir():
        shutil.copytree(path.parent/'media',out/'media',dirs_exist_ok=True)
        for name in ['habous.html','Maalej-Sfax-habous.pdf','Maalej-Said-Ahmed.pdf',
                     'Sfax-1598-1740.csv','Sfax-deeds-request-ar.pdf','Sfax-deeds-request-ar.txt']:
            asset=path.parent/name
            if asset.is_file():
                shutil.copyfile(asset,out/name)
    else:
        # Use an absolute path for remote media and keep the index same-origin.
        page = page.replace('"media/', '"'+SITE+'media/').replace("'media/", "'"+SITE+"media/")
        for asset in ['habous.html','Maalej-Sfax-habous.pdf','Maalej-Said-Ahmed.pdf',
                      'Sfax-1598-1740.csv','Sfax-deeds-request-ar.pdf','Sfax-deeds-request-ar.txt']:
            page = page.replace('href="'+asset, 'href="'+SITE+asset)
    (out/'index.html').write_text(page,encoding='utf-8')
    print("Built dist/index.html with",len(countries),"countries.")
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base',type=Path,help="Path to the public edition's index.html")
    build(parser.parse_args().base)

