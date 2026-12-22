"""Exercise the offline owner's reader on synthetic bundles only."""
import base64
from contextlib import redirect_stdout, redirect_stderr
from io import StringIO
import json
import os
from pathlib import Path
import stat
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from tools import review_submission as review


class ReviewTests(unittest.TestCase):
    def setUp(self):
        scratch = review.ROOT / ".local" / "tmp"
        scratch.mkdir(parents=True, exist_ok=True)
        temp = tempfile.TemporaryDirectory(dir=scratch)
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve()
        uid = "aaaa0000-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
        self.path = self.root / (uid + ".json")
        self.target = self.root / "quarantine"
        self.file = dict(type="image/jpeg", name="file-1.jpg", data="/9j/2Q==")
        self.sub = dict.fromkeys(review.FIELDS, "")
        self.sub.update(kind="claim", name="Example", email="example@example.org",
                        claim="مصدر\n\x1b[31m\u202e", consent=True, files=[self.file])
        self.record = dict(version=1, id=uid, receivedAt="2026-12-22T10:30:00.000Z",
                           submission=self.sub)

    def invoke(self, *args):
        self.path.write_text(json.dumps(self.record), encoding="utf-8")
        out = StringIO()
        with redirect_stdout(out), redirect_stderr(StringIO()):
            review.main([str(self.path), *map(str, args)])
        return out.getvalue()

    def test_private_preview_only(self):
        output = self.invoke()
        self.assertIn(r"مصدر\n\x1b[31m\u202e", output)
        self.assertNotIn(self.file["data"], output)
        self.assertIn("No malware scan", output)
        self.assertEqual(list(self.root.iterdir()), [self.path])

    def test_quarantine_only_and_no_overwrite(self):
        self.sub.update(kind="member", member="Example")
        # No production extraction in the repo. Test the write primitive with
        # synthetic bytes in a disposable directory, separately from its guard.
        self.invoke()
        _, files = review.read_submission(self.path)
        fd = os.open(self.root, os.O_RDONLY | os.O_DIRECTORY)
        self.addCleanup(os.close, fd)
        review.write_quarantine(fd, self.target.name, files)
        f = self.target / "file-1.jpg.bin"
        self.assertEqual(f.read_bytes(), b"\xff\xd8\xff\xd9")
        self.assertEqual(stat.S_IMODE(f.stat().st_mode), 0o600)
        self.assertEqual(stat.S_IMODE(self.target.stat().st_mode), 0o700)
        with self.assertRaises(FileExistsError):
            review.write_quarantine(fd, self.target.name, files)

    def test_reject_unsafe_targets(self):
        repo = self.root / "project"
        repo.mkdir()
        (repo / ".git").touch()
        symlink = self.root / "alias"
        symlink.symlink_to(self.root)
        for path in [self.target, Path("relative"), repo / "q", symlink / "q", self.root / ".." / "q"]:
            with self.subTest(path=path), self.assertRaises(SystemExit):
                self.invoke("--extract", path)

    def test_reject_bad_data_before_extraction(self):
        for change in [dict(name="../bad"), dict(type="text/html"), dict(data="eA==\n"),
                       dict(data="eB=="), dict(data=""),
                       dict(data=base64.b64encode(b"x" * (review.MAX_FILES + 1)).decode())]:
            self.sub.update(files=[dict(self.file, **change)])
            with self.assertRaises(SystemExit):
                self.invoke()
        self.assertFalse(self.target.exists())

    def test_require_unique_keys_and_bounded_input(self):
        for raw in [b'{"version":1,"version":1}', b" " * (review.MAX_JSON + 1)]:
            self.path.write_bytes(raw)
            with self.assertRaises(ValueError):
                review.read_submission(self.path)
        self.sub.update(files=[self.file] * 4)
        with self.assertRaises(SystemExit):
            self.invoke()
