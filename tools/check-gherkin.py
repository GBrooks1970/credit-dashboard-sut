# version: 2 | created: 2026-10-05T20:41Z | project: credit-dashboard-sut | type: tool | language: en-GB
"""Parse every feature file in features-shared/ and report rule coverage.

Fails when a file does not parse, when no feature files are found, or when a business rule BR-01 to BR-15 has no tagged scenario.
Run from the repository root:  python tools/check-gherkin.py
Needs: pip install gherkin-official==29.0.0
"""
import pathlib
import re
import sys

from gherkin.parser import Parser


def check_features(features_dir, root_dir=None):
    """Parse every *.feature file under features_dir and return (summary, failures)."""
    features_path = pathlib.Path(features_dir)
    base = pathlib.Path(root_dir) if root_dir is not None else features_path.parent
    files = sorted(features_path.rglob("*.feature")) if features_path.exists() else []
    scenarios, br, pr, failures = 0, set(), set(), []
    if not files:
        failures.append(f"no feature files found under {features_path}")
    for path in files:
        text = path.read_text(encoding="utf-8")
        try:
            doc = Parser().parse(text)
        except Exception as exc:  # report every unparsable file, not only the first
            try:
                rel = path.relative_to(base)
            except ValueError:
                rel = path
            failures.append(f"{rel}: {exc}")
            continue
        scenarios += sum(1 for child in doc["feature"]["children"] if "scenario" in child)
        br |= set(re.findall(r"@BR-\d\d", text))
        pr |= set(re.findall(r"@PR-\d\d", text))
    missing = sorted(f"@BR-{n:02d}" for n in range(1, 16) if f"@BR-{n:02d}" not in br)
    if missing:
        failures.append(f"business rules with no tagged scenario: {', '.join(missing)}")
    summary = {
        "files": len(files),
        "scenarios": scenarios,
        "br_count": len(br),
        "pr_count": len(pr),
        "missing_br": missing,
    }
    return summary, failures


def main():
    root = pathlib.Path(__file__).resolve().parent.parent
    summary, failures = check_features(root / "features-shared", root)
    print(
        f"{summary['files']} feature files, {summary['scenarios']} scenarios; "
        f"BR tags {summary['br_count']} of 15; PR tags {summary['pr_count']} of 11"
    )
    for failure in failures:
        print(f"  FAIL {failure}")
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
