"""Inspect a private submission offline. Never open attachments automatically."""
import argparse
import base64
from datetime import datetime, timedelta
import json
import os
from pathlib import Path
import stat
import sys
from uuid import UUID


ROOT = Path(__file__).resolve().parents[1]
MAX_JSON, MAX_FILES = 4_000_000, 2_621_440
FIELDS = ("kind", "name", "email", "reference", "member", "relationship", "claim", "source")
TYPES = {"image/jpeg": "jpg", "image/png": "png", "application/pdf": "pdf"}


def require(ok):
    if not ok:
        raise ValueError("Invalid submission or unsafe path")


def unique(pairs):
    obj = dict(pairs)
    require(len(obj) == len(pairs))
    return obj


def read_submission(path):
    fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
    with os.fdopen(fd, "rb") as stream:
        require(stat.S_ISREG(os.fstat(fd).st_mode))
        raw = stream.read(MAX_JSON + 1)
    require(len(raw) <= MAX_JSON)
    obj = json.loads(raw.decode("utf-8"), object_pairs_hook=unique)
    require(isinstance(obj, dict) and set(obj) == {"version", "id", "receivedAt", "submission"})
    require(type(obj["version"]) is int and obj["version"] == 1)
    require(isinstance(obj["id"], str) and isinstance(obj["receivedAt"], str))
    uid = UUID(obj["id"])
    require(uid.version == 4 and str(uid) == obj["id"] and path.name == f"{uid}.json")
    stamp = datetime.fromisoformat(obj["receivedAt"].removesuffix("Z") + (
        "+00:00" if obj["receivedAt"].endswith("Z") else ""))
    require(stamp.utcoffset() == timedelta(0))
    sub = obj["submission"]
    require(isinstance(sub, dict) and set(sub) == {*FIELDS, "consent", "files"})
    require(all(isinstance(sub[k], str) and len(sub[k]) <= 20000 for k in FIELDS))
    require(sub["kind"] in ("claim", "member") and sub["consent"] is True)
    require(isinstance(sub["files"], list) and len(sub["files"]) <= 3)
    files = {}
    remaining = MAX_FILES
    for i, item in enumerate(sub["files"], 1):
        require(isinstance(item, dict) and set(item) == {"type", "name", "data"})
        ext = TYPES[item["type"]]
        name = f"file-{i}.{ext}"
        require(item["name"] == name and isinstance(item["data"], str))
        data = base64.b64decode(item["data"], validate=True)
        require(0 < len(data) <= remaining and base64.b64encode(data).decode() == item["data"])
        remaining -= len(data)
        files[name + ".bin"] = data
    return obj, files


def quarantine(target, files):
    # Walk from the filesystem root using directory handles. Refuse symlinks,
    # existing destinations and any worktree, including a linked Git worktree.
    require(target.is_absolute() and target.name and ".." not in target.parts)
    require(not target.is_relative_to(ROOT) and files)
    flags = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW
    fd = os.open(target.anchor, flags)
    try:
        for part in target.parent.parts[1:]:
            child = os.open(part, flags, dir_fd=fd)
            os.close(fd)
            fd = child
            try:
                os.stat(".git", dir_fd=fd, follow_symlinks=False)
            except FileNotFoundError:
                continue
            raise ValueError("Refusing to extract in a repository")
        write_quarantine(fd, target.name, files)
    finally:
        os.close(fd)


def write_quarantine(parent_fd, folder, files):
    os.mkdir(folder, 0o700, dir_fd=parent_fd)
    fd = os.open(folder, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=parent_fd)
    try:
        for name, data in files.items():
            flags = os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW
            with os.fdopen(os.open(name, flags, 0o600, dir_fd=fd), "wb") as out:
                out.write(data)
    finally:
        os.close(fd)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("record", type=Path, help="Private <UUID>.json file")
    parser.add_argument("--extract", type=Path, help="New absolute directory outside any repository")
    args = parser.parse_args(argv)
    try:
        obj, files = read_submission(args.record)
        print("Private review. Attachments are untrusted. No malware scan performed.")
        for field in ("id", "receivedAt"):
            print(f"{field}: {obj[field]!r}")
        for field in FIELDS:
            print(f"{field}: {obj['submission'][field]!r}")
        for name, data in files.items():
            print(f"{name} ({len(data)} bytes)")
        if args.extract:
            quarantine(args.extract, files)
            print("Quarantined. Scan files before opening in an isolated viewer.")
    except (OSError, ValueError, KeyError, TypeError, RecursionError):
        parser.error("Invalid submission or unsafe path. Check permissions and use a new directory outside Git.")


if __name__ == "__main__":
    main()
