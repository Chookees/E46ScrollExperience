---
name: implementation-tdd
description: Implements architecture and design in small test-driven slices, enforces style-guide decisions, verifies fresh evidence, and records compact handover results. Use only for Developer work and QA repair cycles.
user-invocable: false
---

# Implementation with TDD

## Process

1. Read `inDev/run.md`, the current developer assignment, and all required passed planning assignments.
2. Read the selected style-guide source when enforcement is enabled. Do not duplicate it into the assignment.
3. Inspect existing code patterns and project commands before editing.
4. Work in the smallest coherent slices.
5. For each behavior:
   - RED: add or update a test and confirm it fails for the intended reason.
   - GREEN: implement the smallest correct change and confirm the test passes.
   - REFACTOR: improve structure without changing behavior and rerun relevant tests.
6. For defects, reproduce the issue with a regression test before fixing it whenever technically possible.
7. Keep architecture, design, security, and requirement IDs traceable in the developer assignment.
8. Do not modify Architect or Designer decisions silently. Record a blocker or limitation when a change is necessary.
9. Create external documentation only when explicitly requested in `inDev/run.md`.
10. Never stage, commit, or push.

## Verification

Before any success claim, run fresh applicable checks:

- formatter or style validation when configured,
- linter or static analysis,
- type checking or compilation,
- unit tests,
- integration and end-to-end tests where relevant,
- build or packaging,
- security/dependency checks when applicable.

Record commands, exit codes, counts, and concise failures in `inDev/inDev_prompt_developer.md`. Store bulky logs only under `inDev/` and do not paste them into chat.

When `styleguide:skip`, enforce repository tooling but do not invent subjective style requirements. When a style guide is enabled, unresolved deviations are not `PASSED`; justified technical exceptions belong in `inDev/limitations.md`.

## Repair-cycle rules

- Work only from unresolved QA finding IDs.
- Reproduce before fixing.
- Do not weaken tests or acceptance criteria.
- Run targeted tests first.
- Return compact evidence for QA retest.

## Anti-rationalization

- “I will add tests later” is not TDD.
- A linter pass is not proof of a build or behavior.
- Existing failing tests must be distinguished from newly introduced failures with evidence.
- Confidence is not verification.

## Exit gate

Mark `PASSED` only when all in-scope requirements are implemented or explicitly limited, fresh applicable verification succeeds, no tests were disabled to obtain success, and the handover contains exact evidence paths or commands.
