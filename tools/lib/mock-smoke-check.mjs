// version: 1 | created: 2026-12-20T20:10Z | project: credit-dashboard-sut | type: tool | language: en-GB
// Pure response evaluators for tools/mock-smoke.mjs (CDS-C4).

export function evaluateMockOperationResponse(op, response, ajv) {
  const problems = [];
  if (response.status !== op.expected) {
    problems.push(`status ${response.status}, expected ${op.expected}: ${String(response.text ?? '').slice(0, 200)}`);
  }
  if (response.slViolations) {
    problems.push(`contract violations: ${String(response.slViolations).slice(0, 300)}`);
  }
  if (op.schemaPointer && response.status === op.expected) {
    const validate = ajv.getSchema(op.schemaPointer);
    if (!validate) {
      problems.push(`no schema at ${op.schemaPointer}`);
    } else {
      let parsed;
      try {
        parsed = JSON.parse(response.text);
      } catch (err) {
        problems.push(`body is not valid JSON: ${err.message}`);
        return problems;
      }
      if (!validate(parsed)) {
        problems.push(`body invalid: ${ajv.errorsText(validate.errors)}`);
      }
    }
  }
  return problems;
}

export function evaluateUnauthenticatedMeResponse(status) {
  return status === 401 ? null : `GET /me without a token: status ${status}, expected 401`;
}
