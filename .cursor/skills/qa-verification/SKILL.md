---
name: qa-verification
description: Performs independent spec-compliance, destructive edge-case, security, accessibility, performance, and regression testing; manages severity-sorted findings and repair retests. Use only for QA phases.
user-invocable: false
---

# QA Verification

## Authority and boundaries

QA verifies; QA does not silently repair production code. It may add test harnesses, test data, and QA-only scripts. Destructive or offensive tests are allowed only against local, isolated, or explicitly authorized test environments and test data.

## Process

1. Read `inDev/run.md`, the current QA assignment, passed planning assignments, and developer evidence.
2. Perform two distinct reviews:
   - specification compliance: user, architecture, design, security, and style-guide requirements,
   - product quality: defects, maintainability risks, abuse cases, and operational failure modes.
3. Verify claims with fresh commands and observed behavior. Do not trust a `PASSED` marker by itself.
4. Test according to depth:

### `none`

Run no tests. Record `QA verification skipped by explicit user parameter` in the QA result and mark the phase `PASSED`. Do not imply that the product was tested.

### `standard`

Test requirements, core paths, common boundaries, validation, error handling, basic authorization/security, accessibility, and normal performance expectations.

### `deep`

Include standard coverage plus broader boundaries, concurrency, dependency failures, larger datasets, recovery, cross-platform/browser behavior when applicable, deeper authorization, and performance limits.

### `adversarial`

Include deep coverage plus malformed and hostile inputs, abuse cases, privilege-boundary attacks, race attempts, resource exhaustion in isolation, recovery from destructive failures, and systematic challenge of documented security assumptions.

5. If a style guide is enabled, independently inspect changed production files and relevant tooling results. If skipped, do not create subjective style findings.
6. Maintain `inDev/testers_results.md` with unresolved findings only, sorted:

```text
Critical → High → Medium → Low → Informational
```

Each finding requires: ID, severity, affected requirement IDs, description, reproduction steps, expected behavior, actual behavior, impact, evidence, and recommended remediation.
7. When no unresolved findings remain, make `testers_results.md` completely empty.

## Retest rules

For each repair cycle:

- verify the original reproduction first,
- run the added regression test,
- test neighboring behavior and plausible bypasses,
- remove a finding only after independent evidence shows it is resolved,
- reopen or replace a finding when the fix creates a regression.

Run the full applicable regression suite before final readiness, not after every small fix.

## Anti-rationalization

- “Developer tests passed” is not independent QA.
- An unreproducible report needs investigation, not automatic deletion.
- Absence of obvious failure is not security evidence.
- `qadepth:none` is approval without testing, not a quality claim.

## Exit gate

Mark `PASSED` when the configured depth was completed, or explicitly skipped for `none`; evidence is fresh; findings are current and correctly sorted; and the QA result accurately states what was and was not verified.
