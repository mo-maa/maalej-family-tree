"""Offline format checks only. A reviewer verifies privacy, sources and kinship."""
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import sys
import unicodedata
from urllib.parse import parse_qsl, unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
YEAR = str(datetime.now(timezone.utc).year)
NAME_AR = r"[ء-غـ-ي\u064b-\u065f\u0670ٱپچڤڨگ -]+"
FILE_RE = {"members": r"m-[0-9a-f]{12}", "archive": r"[a-z0-9]+(?:-[a-z0-9]+)*"}
MEMBER = {"id": 14, "parent": 64, "en": 100, "ar": 100, "source": 220}
ARCHIVE = {"title_en": 140, "title_ar": 140, "source": 300, "locator": 220,
           "evidence_en": 800, "evidence_ar": 800}
PRIVATE = re.compile(
    r"@|\b(?:dna|adn|ydna|mtdna|haplogroup|23andme|gedmatch|passport|phone|"
    r"telephone|whatsapp|e-?mail)\b|الحمض النووي|رقم الهاتف|بطاقة التعريف|البريد الإلكتروني",
    re.I,
)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique(pairs):
    record = dict(pairs)
    require(len(record) == len(pairs), "duplicate key / مفتاح مكرّر")
    return record


def read_record(path):
    with path.open("rb") as stream:
        raw = stream.read(8193)
    require(len(raw) <= 8192, "maximum 8 KiB / حجم الملف أكبر من المسموح")
    try:
        data = json.loads(raw.decode("utf-8"), object_pairs_hook=unique)
    except (UnicodeError, json.JSONDecodeError, RecursionError):
        raise ValueError("invalid UTF-8 JSON / ملف JSON غير صالح") from None
    require(isinstance(data, dict), "expected one object / يجب إدراج كائن واحد")
    return data


def script(text, alphabet):
    return any(c.isalpha() and alphabet in unicodedata.name(c, "") for c in text)


def check_url(url):
    # No network requests. A valid URL can still expose private information.
    try:
        parsed = urlsplit(url)
        keys = {k.casefold() for k, _ in parse_qsl(parsed.query)}
        public = (
            parsed.scheme == "https" and parsed.hostname and "." in parsed.hostname
            and parsed.username is None and parsed.port in (None, 443)
            and not any(c.isspace() for c in url) and not PRIVATE.search(unquote(url))
            and unquote(url).isprintable() and "\\" not in unquote(url)
            and not keys.intersection({"token", "access_token", "auth", "key", "signature",
                                       "api_key", "secret", "password", "x-amz-signature"})
        )
    except ValueError:
        public = False
    require(public, "use a public HTTPS link / استعمل رابط HTTPS علنيًا")


def validate(folder, stem, record):
    member = folder == "members"
    fields = MEMBER if member else ARCHIVE
    limits = {**fields, **({"born": 4, "died": 4} if member else {"url": 2048})}
    require(fields.keys() <= record.keys() <= limits.keys(), "check fields / راجع الحقول")
    for key, text in record.items():
        require(isinstance(text, str) and 0 < len(text) <= limits[key]
                and text == text.strip() and text.isprintable(),
                f"{key} — check length and formatting / راجع طول النص وتنسيقه")
        if key == "url":
            check_url(text)
        elif key not in {"id", "parent", "born", "died"}:
            require(not PRIVATE.search(text) and not re.search(
                r"[<>`{}\\]|(?:https?|ftp|mailto|javascript|data):|www\.|^[-=+]|\]\(", text, re.I),
                f"{key} — plain public text only / اكتب نصًا علنيًا بلا تنسيق")
    if not member:
        for kind in ("title", "evidence"):
            require(script(record[kind + "_ar"], "ARABIC")
                    and script(record[kind + "_en"], "LATIN"),
                    f"{kind} — supply both languages / اكتب باللغتين")
        return

    require(record["id"] == stem and record["parent"] != stem
            and re.fullmatch(r"[a-zA-Z][a-zA-Z0-9_-]{0,63}", record["parent"]),
            "check ID and parent / راجع المعرّف ومعرّف الوالد")
    require(re.fullmatch(NAME_AR, record["ar"]) and script(record["ar"], "ARABIC"),
            "use Arabic letters / اكتب الاسم بالعربية")
    require(script(record["en"], "LATIN") and all(
        c in " .’'ʻʼʿʾ-" or "\u0300" <= c <= "\u036f" or script(c, "LATIN")
        for c in record["en"]), "use Latin letters / اكتب الاسم بالحروف اللاتينية")
    source = record["source"]
    require(len(source) >= 3 and any(c.isalpha() for c in source)
            and not re.search(r"(?:\+?\d[ ./()–—-]*){7}", source),
            "check the short citation / راجع المرجع المختصر")
    for key in ("born", "died"):
        if key in record:
            require(re.fullmatch("[1-9][0-9]{3}", record[key]) and record[key] <= YEAR,
                    f"{key} — invalid year / سنة غير صالحة")
    require(record.get("born", "1000") <= record.get("died", YEAR),
            "death before birth / الوفاة قبل الولادة")


def validate_all(root):
    parents = {}
    for folder, pattern in FILE_RE.items():
        directory = root / folder
        require(not directory.is_symlink() and directory.is_dir(),
                f"{folder} — expected a directory / المجلّد غير صالح")
        for path in sorted(directory.iterdir()):
            require(not path.is_symlink() and path.is_file(),
                    f"{folder} — regular files only / ملفات عادية فقط")
            if path.name == "README.md":
                continue
            require(path.suffix == ".json" and len(path.stem) <= 80
                    and re.fullmatch(pattern, path.stem),
                    f"{folder} — invalid filename / اسم ملف غير صالح")
            try:
                record = read_record(path)
                validate(folder, path.stem, record)
            except ValueError as error:
                raise ValueError(f"{folder}/{path.name} — {error}") from None
            if folder == "members":
                parents[path.stem] = record["parent"]

    # Parents already on the website may have no proposal file in this repository.
    checked = set()
    for child in parents:
        seen = set()
        while child in parents and child not in checked:
            require(child not in seen, "cycle in parent links / حلقة في النسب")
            seen.add(child)
            child = parents[child]
        checked.update(seen)


if __name__ == "__main__":
    try:
        validate_all(ROOT)
    except (OSError, ValueError) as error:
        sys.exit(str(error) if isinstance(error, ValueError) else "Read error / تعذّرت القراءة")
    print("Format checks passed. Human review is still needed. / البنية سليمة وتبقى المراجعة البشرية ضرورية.")
