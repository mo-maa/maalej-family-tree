"""Assemble the public website from this checkout. Python 3.10+, no network."""
import argparse
import base64
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import re
from string import Template

ROOT = Path(__file__).resolve().parents[1]
EDITION = ROOT / "edition"
SRC = ROOT / "src"
DOWNLOADS = (
    "habous.html", "Maalej-Sfax-habous.pdf", "Maalej-Said-Ahmed.pdf",
    "Sfax-1598-1740.csv", "Sfax-deeds-request-ar.pdf", "Sfax-deeds-request-ar.txt",
    "Maalej-Medina-1932.pdf", "Maalej-Medina-sources.csv", "Medina-enquiry-ar.txt",
)
EMBEDDED = {
    "elevations": "elevations.gz",
    "archiveGuide": "archive-guide.pdf",
    "peopleCsv": "people.csv",
    "scanCsv": "scans.csv",
    "blankForm": "blank-form.html",
}


def read(path):
    return path.read_text(encoding="utf-8")


def load(path):
    return json.loads(read(path))


def encode(obj):
    # Prevent text in the transcriptions from terminating an inline script.
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("</", r"<\/")


def b64(path):
    return base64.b64encode(path.read_bytes()).decode("ascii")


def geography(records):
    data = ROOT / "data"
    geo = load(data / "country-index.json")
    geo["map"] = load(data / "world-map.json")
    geo["records"] = load(data / "country-records.json")
    for i, label in enumerate(geo["peopleKeys"]):
        card = records["notables"][i]
        if card["en"] + "|" + card["role"] != label:
            raise SystemExit("Directory order changed. Reconcile country-index.json first.")
    for i, place in enumerate(geo["siteKeys"]):
        if records["places"][i]["name"] != place:
            raise SystemExit("Archive places changed. Check the place links.")
    countries = {x["code"] for x in geo["countries"]}
    for item in geo["records"]:
        if item["country"] not in countries or not item["url"].startswith("https://"):
            raise SystemExit("Check the country or URL for " + item["name"])
    return geo


def search_archive(records):
    rows = load(EDITION / "archive.json")
    if len({row["id"] for row in rows}) != len(rows):
        raise SystemExit("Duplicate archive identifier.")
    facts = {
        "total": len(rows),
        "review": sum(bool(row.get("review")) for row in rows),
        "counts": dict(Counter(row["collection"] for row in rows)),
    }
    if facts != records["archiveFacts"]:
        raise SystemExit("Archive totals or collections disagree with edition/records.json.")
    payload = encode(rows).encode("utf-8")
    return "archive-" + sha256(payload).hexdigest()[:16] + ".json", payload


def styles(order):
    fonts = EDITION / "fonts"
    faces = Template(read(SRC / "fonts.css")).substitute({
        p.stem.replace("-", "_"): b64(p) for p in fonts.glob("*.woff2")
    })
    css = "".join(read(SRC / name) for name in order["styles"])
    css = css.replace("@medina", "data:image/png;base64," + b64(EDITION / "embedded/sfax.png"))
    css = css.replace("@sfaxFlag", "data:image/svg+xml;base64," + b64(EDITION / "embedded/flag.svg"))
    return faces + css


def public_files(graphics):
    # Only ship referenced media and the named research files, never proposal directories.
    files = {name: (EDITION / "downloads" / name).read_bytes() for name in DOWNLOADS}
    for group in graphics.values():
        for name in group.values():
            if name.startswith("data:image/") or name in files:
                continue
            match = re.fullmatch(r"media/([0-9a-f]{24})\.(webp|jpg|png)", name)
            if not match:
                raise SystemExit("Expected a local, content-addressed image.")
            data = (EDITION / name).read_bytes()
            if sha256(data).hexdigest()[:24] != match[1]:
                raise SystemExit("Image does not match its filename: " + name)
            files[name] = data
    return files


def build():
    order = load(SRC / "order.json")
    records = load(EDITION / "records.json")
    if records.get("publicEdition") is not True or "privateLine" in records:
        raise SystemExit("Only the filtered public edition is permitted.")
    records["geography"] = geography(records)
    archive, payload = search_archive(records)
    graphics = load(EDITION / "graphics.json")
    files = public_files(graphics)
    files[archive] = payload
    credit = load(EDITION / "dnaCredit.json")
    if set(credit) != {"profile"} or credit["profile"] not in {p["id"] for p in records["people"]}:
        raise SystemExit("Unknown public contributor credit.")
    notices = read(EDITION / "fonts/NOTICES.txt")
    shell = Template("".join(read(SRC / "shell.html").splitlines()))
    html = shell.substitute(
        styles=styles(order),
        scripts="\n".join(read(SRC / name) for name in order["scripts"]) + "\ninit();",
        archive=archive, records=encode(records), graphics=encode(graphics),
        coast=encode(load(EDITION / "coast.json")), dnaCredit=json.dumps(credit),
        font_notices="<!--\n" + notices + "\n-->",
        **{key: b64(EDITION / "embedded" / name) for key, name in EMBEDDED.items()},
    )
    if 'id="privateLine"' in html:
        raise SystemExit("Private content in the public template.")
    files["index.html"] = html.encode("utf-8")

    out = ROOT / "dist"
    if out.is_symlink() or any(p.is_symlink() for p in out.rglob("*")):
        raise SystemExit("Refusing to write through a symlink in dist/.")
    extras = {p.relative_to(out).as_posix() for p in out.rglob("*") if p.is_file()} - files.keys()
    if extras:
        raise SystemExit("Unexpected or stale files in dist/. Move it aside and rebuild.")
    (out / "media").mkdir(parents=True, exist_ok=True)
    for name, data in files.items():
        (out / name).write_bytes(data)
    print(f"Built {len(files)} public files with {records['archiveFacts']['total']} archive entries.")


if __name__ == "__main__":
    argparse.ArgumentParser(description=__doc__).parse_args()
    build()
