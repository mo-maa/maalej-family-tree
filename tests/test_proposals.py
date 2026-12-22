"""Exercise the public examples and the boundary between proposals and review."""
import json
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from tools.validate_contributions import validate


def example(folder):
    guide = ROOT / folder / "README.md"
    return json.loads(guide.read_text(encoding="utf-8").split("```json")[1].split("```")[0])


MEMBER = example("members")
LEAD = example("archive")
LIMITS = {"source": 220, "locator": 200, "relationshipEvidence": 500,
          "deathEvidence": 300, "conflicts": 400}


class ProposalTests(unittest.TestCase):
    def member(self, **changes):
        validate("members", MEMBER["id"], {**MEMBER, **changes})

    def test_examples_and_arabic_evidence(self):
        self.member()
        self.member(born="1830", died="1894", source="سجلّ الوفيات",
                    locator="رسم عدد 6 بتاريخ 1894-07-09",
                    relationshipEvidence="يذكر الرسم الاسم واسم أبيه ومهنة كلّ منهما.",
                    deathEvidence="ثبتت وفاته في سنّ الرابعة والستّين.",
                    conflicts="اختلف اسم الأب في الرسم الآخر.")
        validate("archive", "example-market-ledger", LEAD)
        validate("archive", "example-market-ledger", dict(LEAD, url="https://example.org/catalogue"))

    def test_evidence_is_required_and_bounded(self):
        for key, limit in LIMITS.items():
            self.member(**{key: "ص ١"})
            self.member(**{key: "x" * limit})
            with self.subTest(missing=key), self.assertRaises(ValueError):
                validate("members", MEMBER["id"], {k: v for k, v in MEMBER.items() if k != key})
            for value in (None, [], 42, "", "aa", "123", " abc", "abc ", "a\nb", "x" * (limit + 1)):
                with self.subTest(key=key, value=value), self.assertRaises(ValueError):
                    self.member(**{key: value})

    def test_no_links_markup_or_common_private_data_in_member_evidence(self):
        for key in LIMITS:
            for value in ("See https://example.org", "www.example.org", "example.org", "example.xyz",
                          "<b>text</b>", "test@example.org", "test +216 00 000 000",
                          "الهاتف الخاص", "البريد الإلكتروني", "private DNA report"):
                with self.subTest(key=key, value=value), self.assertRaises(ValueError):
                    self.member(**{key: value})

    def test_contributors_cannot_decide_status(self):
        for folder, data in (("members", MEMBER), ("archive", LEAD)):
            for key in ("status", "approved", "proof", "ids", "reviewer"):
                with self.subTest(folder=folder, key=key), self.assertRaises(ValueError):
                    validate(folder, data.get("id", "example-market-ledger"), {**data, key: "accepted"})

    def test_years_and_links(self):
        for change in ({"born": "1902", "died": "1901"}, {"died": 1894},
                       {"died": ""}, {"url": "https://example.org"}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                self.member(**change)
        for url in ("http://example.org", "https://example.org/?token=private"):
            with self.subTest(url=url), self.assertRaises(ValueError):
                validate("archive", "example-market-ledger", dict(LEAD, url=url))


if __name__ == "__main__":
    unittest.main()
