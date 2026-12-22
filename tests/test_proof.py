"""In-memory editorial reviews of a fictional register. No family data required."""
from copy import deepcopy
from hashlib import sha256
import unittest

from src.proof import digest, enforce_changes, prior_claims, validate_reviews


CHILD = "m-00000000000a"


def claim(key, kind, **fields):
    return dict(
        key=key, kind=kind, status="proved", unresolved=False,
        question=["What does the entry establish?", "ماذا يثبت الرسم؟"],
        search=["Examined the register and index.", "راجعنا الدفتر والفهرس."],
        analysis=["The name and trade match.", "تطابق الاسم والمهنة."],
        conflicts=["The namesake has another father.", "اختلف اسم أبي سميّه."],
        conclusion=["The entry identifies the child.", "يحدّد الرسم هويّة الابن."],
        next=["Check the next volume.", "نراجع المجلّد التالي."],
        sources=[dict(archive="folio", origin="register", form="original",
                      information="primary", evidence="direct",
                      observation=["The death entry names the father.", "يسمّي رسم الوفاة الأب."])],
        **fields,
    )


def approval(case, evidence, proposal=None):
    return dict(reviewer="momaa-msft", date="2020-01-01",
                tests=["search", "citations", "correlation", "conflicts", "conclusion"],
                digest=digest(case, evidence, proposal))


class ReviewTests(unittest.TestCase):
    def setUp(self):
        self.row = dict(id="folio", level="checked", reference="Fictional register, folio 2")
        self.people = {"root": dict(id="root", died="1870")}
        self.prior = prior_claims(self.people, [], [self.row])
        self.proposal = dict(id=CHILD, parent="root", en="Example", ar="مثال",
                             source="Fictional register", locator="Folio 2",
                             relationshipEvidence="The deceased and father are both named.",
                             deathEvidence="The death entry is in the register.",
                             conflicts="The namesake had another father.")
        self.people[CHILD] = dict(id=CHILD, parent="root", en="Example", ar="مثال", contribution=True)
        self.link = claim("link", "parentage", relation=[CHILD, "root"])
        self.death = claim("death", "event", subject=CHILD, event="death")
        self.cases = [self.link, self.death]
        self.approvals = {c["key"]: approval(c, [self.row], self.proposal) for c in self.cases}

    def review(self):
        return validate_reviews(self.cases, self.approvals, [self.row], self.people,
                                {}, [self.proposal])

    def test_single_inspected_source_can_support_separately_reviewed_claims(self):
        reviewed = self.review()
        self.assertEqual(reviewed, self.cases)
        enforce_changes(self.prior, reviewed, self.people, [], [self.row], [self.proposal])

    def test_contribution_flag_alone_cannot_replace_a_proposal(self):
        reviewed = self.review()
        with self.assertRaisesRegex(ValueError, "proposal"):
            enforce_changes(self.prior, reviewed, self.people, [], [self.row], [])

    def test_incomplete_proposal_fails_even_with_reviews(self):
        for key in ("locator", "relationshipEvidence", "deathEvidence", "conflicts"):
            incomplete = {k: v for k, v in self.proposal.items() if k != key}
            signed = {c["key"]: approval(c, [self.row], incomplete) for c in self.cases}
            with self.subTest(key=key), self.assertRaisesRegex(ValueError, "incomplete proposal"):
                validate_reviews(self.cases, signed, [self.row], self.people, {}, [incomplete])

    def test_approval_is_bound_to_the_analysis_evidence_and_proposal(self):
        for target, field in ((self.link, "analysis"), (self.row, "reference"),
                              (self.proposal, "locator")):
            with self.subTest(field=field):
                old = target[field]
                target[field] = ["Edited", "تعديل"] if field == "analysis" else "Edited"
                with self.assertRaisesRegex(ValueError, "digest"):
                    self.review()
                target[field] = old

    def test_review_must_be_complete_current_and_authorized(self):
        original = self.approvals["link"]
        for change in ({"reviewer": "someone-else"}, {"date": "9999-01-01"},
                       {"tests": ["search"]}, {"digest": ""}):
            self.approvals["link"] = {**original, **change}
            with self.subTest(change=change), self.assertRaises(ValueError):
                self.review()
        self.approvals["link"] = original
        self.approvals["obsolete"] = original
        with self.assertRaisesRegex(ValueError, "unused"):
            self.review()

    def test_unreviewable_claims_cannot_be_approved_even_with_matching_digest(self):
        for field, value in (("unresolved", True), ("search", ["Search", ""]),
                             ("relation", [CHILD, CHILD]), ("sources", [])):
            bad = {**self.link, field: value}
            with self.subTest(field=field), self.assertRaises(ValueError):
                validate_reviews([bad], {"link": approval(bad, [self.row])},
                                 [self.row], self.people, {})

    def test_citation_must_identify_inspected_non_context_evidence(self):
        for row, citation in (({"level": "lead"}, {}), ({"rejected": True}, {}),
                              ({}, {"evidence": "context"}), ({}, {"archive": "absent"}),
                              ({}, {"page": 1}), ({}, {"information": "unclassified"})):
            document = {**self.row, **row}
            case = deepcopy(self.link)
            case["sources"][0].update(citation)
            with self.subTest(row=row, citation=citation), self.assertRaises(ValueError):
                validate_reviews([case], {"link": approval(case, [document])},
                                 [document], self.people, {"1": "scan"})

    def test_scan_changes_invalidate_the_review(self):
        source = self.link["sources"][0]
        del source["archive"]
        source["page"] = 1
        signed = {"link": approval(self.link, [sha256(b"scan").hexdigest()])}
        validate_reviews([self.link], signed, [], self.people, {"1": "scan"})
        with self.assertRaisesRegex(ValueError, "digest"):
            validate_reviews([self.link], signed, [], self.people, {"1": "replaced"})

    def test_new_member_needs_parentage_and_death_even_without_years(self):
        for kept, missing in ((self.link, "death"), (self.death, "parentage")):
            key = kept["key"]
            with self.subTest(missing=missing), self.assertRaisesRegex(ValueError, missing):
                validate_reviews([kept], {key: self.approvals[key]}, [self.row],
                                 self.people, {}, [self.proposal])

    def test_death_review_does_not_authorize_an_exact_year(self):
        self.proposal["died"] = self.people[CHILD]["died"] = "1900"
        self.approvals = {c["key"]: approval(c, [self.row], self.proposal) for c in self.cases}
        with self.assertRaisesRegex(ValueError, "year"):
            self.review()
        wrong = claim("year", "event", subject=CHILD, event="died", year="1901")
        self.cases.append(wrong)
        self.approvals["year"] = approval(wrong, [self.row], self.proposal)
        with self.assertRaisesRegex(ValueError, "unmatched"):
            self.review()


class ChangeTests(unittest.TestCase):
    def setUp(self):
        self.people = {"a": dict(id="a"), "b": dict(id="b"), "c": dict(id="c", parent="a", born="1800")}
        self.prior = prior_claims(self.people, [], [])

    def test_direct_changes_cannot_bypass_proposals(self):
        for change in ({"parent": "b"}, {"born": "1801"}, {"died": "1850"},
                       {"relatedTo": "a", "relationship": "Mother"}):
            people = deepcopy(self.people)
            people["c"].update(change)
            with self.subTest(change=change), self.assertRaises(ValueError):
                enforce_changes(self.prior, [], people, [], [])
        self.people[CHILD] = dict(id=CHILD, parent="a", contribution=True)
        with self.assertRaises(ValueError):
            enforce_changes(self.prior, [], self.people, [], [])

    def test_supported_link_is_not_a_proved_change(self):
        self.people["c"]["parent"] = "b"
        case = claim("link", "parentage", relation=["c", "b"])
        case["status"] = "supported"
        with self.assertRaisesRegex(ValueError, "parent"):
            enforce_changes(self.prior, [case], self.people, [], [])

    def test_inherited_record_and_passage_require_review_after_substantive_edit(self):
        record = dict(key="register", ids=["c"], index=2, title="First entry")
        row = dict(id="folio", level="checked", reference="Folio 1")
        prior = prior_claims(self.people, [record], [row])
        enforce_changes(prior, [], self.people, [dict(record, index=5)], [row])
        with self.assertRaisesRegex(ValueError, "association"):
            enforce_changes(prior, [], self.people, [dict(record, title="Other entry")], [row])
        with self.assertRaisesRegex(ValueError, "passage"):
            enforce_changes(prior, [], self.people, [record], [dict(row, reference="Folio 2")])

    def test_unlinked_leads_are_allowed_but_assignments_and_readings_need_review(self):
        record = dict(key="register", ids=[])
        row = dict(id="folio", level="lead")
        enforce_changes(self.prior, [], self.people, [record], [row])
        with self.assertRaisesRegex(ValueError, "association"):
            enforce_changes(self.prior, [], self.people, [dict(record, ids=["c"])], [row])
        with self.assertRaisesRegex(ValueError, "passage"):
            enforce_changes(self.prior, [], self.people, [record], [dict(row, level="checked")])


if __name__ == "__main__":
    unittest.main()
