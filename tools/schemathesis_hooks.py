# version: 2 | created: 2026-10-17T00:00Z | project: credit-dashboard-sut | type: tool | language: en-GB
"""Schemathesis hooks for tools/schemathesis-run.mjs (CDS-38 R2-A-13; CDS-MAINT-01 R-04).

The contract names a preferred name with the pattern \\p{L}, which Python's regular expressions cannot read: Schemathesis's own
response check reports a letter such as "µ" as a violation. Switching that check off for the whole operation (as schemathesis.toml
did before) also stopped it seeing a leaked property or a wrong type in that response. This check takes its place for the one
operation: it resolves internal `$ref` response objects (including 400, 401 and 422 `application/problem+json` responses) and
validates every response against the contract's schema with the \\p{L} patterns removed, so everything else in the schema
(status, content-type, types, required members, `additionalProperties: false`) is still enforced. The pattern itself is checked
by the service tests, which use a validator that understands \\p{L}.
"""
import copy
import os

import jsonschema_rs
import schemathesis
import yaml

CONTRACT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'DOCS', '.architecture', 'openapi.yaml')
OPERATION = ('/me/profile/preferred-name', 'patch')


def _strip_unicode_class_patterns(node):
    if isinstance(node, dict):
        return {k: _strip_unicode_class_patterns(v) for k, v in node.items() if not (k == 'pattern' and isinstance(v, str) and '\\p{' in v)}
    if isinstance(node, list):
        return [_strip_unicode_class_patterns(v) for v in node]
    return node


def _resolve_ref(node, document):
    seen = set()
    current = node
    while isinstance(current, dict) and isinstance(current.get('$ref'), str):
        ref = current['$ref']
        if not ref.startswith('#/') or ref in seen:
            raise AssertionError(f'unsupported or cyclic $ref in contract: {ref}')
        seen.add(ref)
        target = document
        for part in ref[2:].split('/'):
            key = part.replace('~1', '/').replace('~0', '~')
            target = target[key]
        current = target
    return current


with open(CONTRACT, encoding='utf-8') as handle:
    _DOCUMENT = yaml.safe_load(handle)
_COMPONENTS = _strip_unicode_class_patterns(copy.deepcopy(_DOCUMENT['components']))


def _header_value(headers, name):
    target = name.lower()
    for key, value in (headers or {}).items():
        if key.lower() == target:
            if isinstance(value, (list, tuple)):
                return value[0] if value else ''
            return str(value)
    return ''


def validate_preferred_name_response(status_code, content_type, body):
    """Validate a PATCH /me/profile/preferred-name response against the contract (200, 400, 401, 422)."""
    declared = _DOCUMENT['paths'][OPERATION[0]][OPERATION[1]]['responses'].get(str(status_code))
    if declared is None:
        raise AssertionError(f'preferred-name returned undocumented status {status_code}')
    resolved = _resolve_ref(declared, _DOCUMENT)
    content = resolved.get('content') or {}
    if not content:
        return
    media_type = (content_type or '').split(';', 1)[0].strip().lower()
    media = content.get(media_type)
    if media is None:
        raise AssertionError(
            f"preferred-name {status_code} response has undocumented content-type '{media_type}' "
            f"(expected one of: {', '.join(sorted(content))})"
        )
    schema = _strip_unicode_class_patterns(media['schema'])
    validator = jsonschema_rs.Draft202012Validator({**schema, 'components': _COMPONENTS})
    errors = list(validator.iter_errors(body))
    if errors:
        raise AssertionError(f'preferred-name {status_code} response does not match the contract: {errors[0].message}')


@schemathesis.check
def preferred_name_conformance(ctx, response, case):
    """The preferred-name responses match the contract's schema, apart from the \\p{L} pattern."""
    actual_method = (getattr(case, 'method', None) or case.operation.method).lower()
    if (case.operation.path, actual_method) != OPERATION:
        return
    content_type = _header_value(response.headers, 'content-type')
    try:
        body = response.json()
    except Exception as exc:
        raise AssertionError(f'preferred-name {response.status_code} response body is not valid JSON: {exc}') from exc
    validate_preferred_name_response(response.status_code, content_type, body)
