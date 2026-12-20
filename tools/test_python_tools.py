# version: 2 | created: 2026-12-20T20:00Z | project: credit-dashboard-sut | type: test | language: en-GB
"""Unit and negative-control tests for Python tooling (CDS-MAINT-01 R-04 and CDS-C4)."""
import importlib.util
import sys
import tempfile
import types
import unittest
from pathlib import Path

TOOLS_DIR = Path(__file__).resolve().parent
REPO_ROOT = TOOLS_DIR.parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

import schemathesis_hooks as hooks


def _load_check_gherkin():
    spec = importlib.util.spec_from_file_location('check_gherkin', TOOLS_DIR / 'check-gherkin.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


check_gherkin = _load_check_gherkin()


def _case(path='/me/profile/preferred-name', method='PATCH'):
    return types.SimpleNamespace(operation=types.SimpleNamespace(path=path, method=method))


def _response(status_code, content_type, body):
    return types.SimpleNamespace(
        status_code=status_code,
        headers={'content-type': [content_type]},
        json=lambda: body,
    )


class PreferredNameConformanceTests(unittest.TestCase):
    def test_valid_200_with_unicode_letter_passes(self):
        hooks.validate_preferred_name_response(200, 'application/json; charset=utf-8', {'preferredName': '\u00b5'})
        hooks.validate_preferred_name_response(200, 'application/json', {'preferredName': None})

    def test_valid_problem_responses_400_401_422_pass(self):
        for status, ptype, title in [
            (400, '/problems/validation', 'Validation failed'),
            (401, '/problems/unauthenticated', 'Unauthenticated'),
            (422, '/problems/rule-violation/preferred-name-invalid', 'Preferred name refused'),
        ]:
            body = {'type': ptype, 'title': title, 'status': status, 'detail': 'Example detail'}
            hooks.validate_preferred_name_response(status, 'application/problem+json; charset=utf-8', body)
            hooks.preferred_name_conformance(None, _response(status, 'application/problem+json; charset=utf-8', body), _case())

    def test_corrupted_422_missing_required_fields_fails(self):
        with self.assertRaises(AssertionError) as ctx:
            hooks.preferred_name_conformance(
                None,
                _response(422, 'application/problem+json; charset=utf-8', {'status': 422}),
                _case(),
            )
        self.assertIn('422', str(ctx.exception))

    def test_422_with_wrong_field_type_fails(self):
        bad = {'type': '/problems/rule-violation/preferred-name-invalid', 'title': 'Bad', 'status': '422'}
        with self.assertRaises(AssertionError):
            hooks.validate_preferred_name_response(422, 'application/problem+json', bad)

    def test_wrong_content_type_fails_for_200_and_422(self):
        with self.assertRaises(AssertionError) as ctx422:
            hooks.validate_preferred_name_response(
                422,
                'text/plain',
                {'type': '/problems/rule-violation/preferred-name-invalid', 'title': 'Bad', 'status': 422},
            )
        self.assertIn('content-type', str(ctx422.exception))
        with self.assertRaises(AssertionError) as ctx200:
            hooks.validate_preferred_name_response(200, 'text/plain', {'preferredName': 'Sam'})
        self.assertIn('content-type', str(ctx200.exception))

    def test_200_with_unexpected_extra_property_fails(self):
        with self.assertRaises(AssertionError):
            hooks.validate_preferred_name_response(200, 'application/json', {'preferredName': 'Sam', 'leaked': True})

    def test_undocumented_status_fails(self):
        with self.assertRaises(AssertionError) as ctx:
            hooks.validate_preferred_name_response(418, 'application/problem+json', {'type': '/x', 'title': 'x', 'status': 418})
        self.assertIn('418', str(ctx.exception))

    def test_other_operations_and_non_patch_coverage_methods_are_ignored(self):
        hooks.preferred_name_conformance(None, _response(418, 'text/plain', {}), _case('/me', 'GET'))
        trace_case = types.SimpleNamespace(
            method='TRACE',
            operation=types.SimpleNamespace(path='/me/profile/preferred-name', method='PATCH'),
        )
        hooks.preferred_name_conformance(
            None,
            _response(405, 'application/problem+json', {'type': '/problems/method-not-allowed', 'title': 'Method not allowed', 'status': 405}),
            trace_case,
        )


class CheckGherkinTests(unittest.TestCase):
    def test_real_features_shared_passes(self):
        summary, failures = check_gherkin.check_features(REPO_ROOT / 'features-shared', REPO_ROOT)
        self.assertEqual(failures, [])
        self.assertEqual(summary['br_count'], 15)
        self.assertGreater(summary['files'], 0)

    def test_empty_directory_fails_with_zero_files_and_15_missing_rules(self):
        with tempfile.TemporaryDirectory() as tmp:
            summary, failures = check_gherkin.check_features(Path(tmp))
            self.assertEqual(summary['files'], 0)
            self.assertEqual(len(summary['missing_br']), 15)
            joined = '\n'.join(failures)
            self.assertIn('no feature files found', joined)
            self.assertIn('@BR-01', joined)
            self.assertIn('@BR-15', joined)

    def test_missing_br15_tag_fails_and_names_br15(self):
        with tempfile.TemporaryDirectory() as tmp:
            tags = ' '.join(f'@BR-{n:02d}' for n in range(1, 15))
            (Path(tmp) / 'sample.feature').write_text(
                f'{tags}\nFeature: Sample\n  Scenario: Covered\n    Given something\n',
                encoding='utf-8',
            )
            summary, failures = check_gherkin.check_features(Path(tmp))
            self.assertEqual(summary['missing_br'], ['@BR-15'])
            self.assertEqual(len(failures), 1)
            self.assertIn('@BR-15', failures[0])

    def test_malformed_gherkin_syntax_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            tags = ' '.join(f'@BR-{n:02d}' for n in range(1, 16))
            (Path(tmp) / 'broken.feature').write_text(
                f'{tags}\nNotAKeyword: broken syntax here\n  Scenario: Never parsed\n',
                encoding='utf-8',
            )
            _, failures = check_gherkin.check_features(Path(tmp))
            self.assertTrue(any('broken.feature' in f for f in failures), failures)


if __name__ == '__main__':
    unittest.main()
