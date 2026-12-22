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
# Contributors describe the evidence. Editorial decisions never belong in a proposal.
EVIDENCE = {"source": 220, "locator": 200, "relationshipEvidence": 500,
            "deathEvidence": 300, "conflicts": 400}
MEMBER = {"id": 14, "parent": 64, "en": 100, "ar": 100, **EVIDENCE}
ARCHIVE = {"title_en": 140, "title_ar": 140, "source": 300, "locator": 220,
           "evidence_en": 800, "evidence_ar": 800}
PRIVATE = re.compile(
    r"@|\b(?:d[. -]?n[. -]?a|adn|genom(?:e|ic|ique)?|genetic\w*|genetique\w*|haplo(?:group|type)\w*|"
    r"ystr|ydna|mtdna|snp|rs\d{3,}|ancestrydna|23\s*and\s*me|myheritage|ftdna|gedmatch|[acgt]{16,}|"
    r"phone|cellphone|mobile|whats\s*app|e[- ]?mail|address|adresse|telephone|tel|"
    r"passport|social security|national id)\b|"
    r"الحمض\s*النووي|تحليل\s*وراثي|مورثات|جين(?:ات|ي[هة]?)\b|سلال[هة]\s*جيني|هاتف|جوال|عنوان|"
    r"بريد\s*(?:الالكتروني|الكتروني)|واتساب|واتس\s*اب|بطاق[هة]\s*التعريف|جواز\s*السفر",
    re.I,
)
MARKUP = re.compile(
    r"[<>`{}\\]|(?:https?|ftp|data|javascript|vbscript|mailto|tel|file)\s*:|"
    r"//|www\.|\b[\w-]+\.(?:[a-z]{2,63}|تونس|مصر|المغرب|الجزائر)\b|"
    r"&#|&(?:lt|gt|colon|commat);|\bon[a-z]+\s*=|\]\(|\$\(|^[-=+]", re.I,
)
# Ignore standalone publication dates before screening for long phone-like numbers.
DATE = re.compile(r"(?<!\d)[12]\d{3}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])(?!\d)")
LONG_NUMBER = re.compile(r"(?:\d[ ./()–—-]*){7}")


def folded(text):
    """Compare normalized text without modifying the submitted spellings."""
    return "".join(c for c in unicodedata.normalize("NFKD", text)
                   if not unicodedata.combining(c) and c != "ـ")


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
            and not any(c.isspace() for c in url) and not PRIVATE.search(folded(unquote(url)))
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
            plain = folded(text)
            require(not PRIVATE.search(plain) and not MARKUP.search(plain),
                    f"{key} — plain public text only / اكتب نصًا علنيًا بلا تنسيق")
            if member and key in EVIDENCE:
                require(len(text) >= 3 and any(c.isalpha() for c in plain)
                        and not LONG_NUMBER.search(DATE.sub(" ", plain)),
                        f"{key} — use at least 3 characters including a letter, without private numbers"
                        " / اكتب ثلاثة محارف على الأقلّ بينها حرف واترك الأرقام الخاصّة")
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
