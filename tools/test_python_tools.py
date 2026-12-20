# version: 1 | created: 2026-12-20T20:00Z | project: credit-dashboard-sut | type: test | language: en-GB
"""Unit and negative-control tests for Python tooling (CDS-MAINT-01 R-04)."""
import sys
import types
import unittest
from pathlib import Path

TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

import schemathesis_hooks as hooks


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


if __name__ == '__main__':
    unittest.main()
