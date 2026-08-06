---
name: workflow-and-handover
description: Controls intake, parameter parsing, style-guide resolution, Git isolation, strict phase dispatch, compact handovers, approvals, QA repair loops, and final output. Use before any software-development orchestration work.
user-invocable: false
---

# Workflow and Handover

## Non-negotiable rules

- The user speaks only to the Development Orchestrator.
- In `full` mode, execute Architect → Designer → Developer → QA in that order.
- A phase is complete only after its assigned role actually ran and wrote a matching `PASSED` result.
- Never infer completion from a file's existence.
- Never perform another role merely to avoid dispatching it. A documented sequential fallback is allowed only where the platform cannot delegate.
- Keep chat output minimal. Store details under `inDev/`.
- Never run `git add`, `git commit`, or `git push`.

## Parameter grammar

Recognize optional blocks anywhere in the prompt:

```text
-[name:value]
```

Remove recognized blocks before extracting requirements. Reject duplicate names, unknown names, missing values, and invalid values. Do not silently correct them.

| Parameter | Values | Default |
|---|---|---|
| `qarepairs` | integer `0` through `10` | `5` |
| `qadepth` | `standard`, `deep`, `adversarial`, `none` | `deep` |
| `research` | `off`, `auto`, `deep` | `auto` |
| `clarify` | `all`, `blocking`, `thorough`, `none` | `blocking` |
| `approval` | `none`, `architecture`, `design`, `all` | `none` |
| `mode` | `full`, `planning`, `implementation`, `qa` | `full` |
| `styleguide` | `ask`, `skip` | `skip` |

Canonicalize values in `inDev/run.md` without extra whitespace.

## Style-guide resolution

This rule is independent of `clarify`.

When `styleguide:ask`:

1. Check whether the user explicitly supplied one of the following:
   - a repository path or uploaded document,
   - rules in the prompt,
   - a URL or named standard,
   - explicit permission to follow existing repository conventions.
2. If none was supplied, ask exactly one concise question and wait:

```text
Which coding style guide should be followed? Provide a file, repository path, URL, rules, or say “follow existing repository conventions”. Use -[styleguide:skip] to skip this gate.
```

3. Do not invent or select a style guide on the user's behalf.
4. Store only the source reference and enforcement state in `inDev/run.md`; do not copy a large guide into multiple assignments.

When `styleguide:skip`:

- Do not ask for a style guide.
- Do not invent style findings.
- Existing compiler, formatter, linter, and repository-enforced rules still apply.

## Clarification policy

- `all`: ask about every uncertainty; make no discretionary product decision.
- `blocking`: ask only when the answer changes product scope, security, compliance, architecture compatibility, or testable acceptance criteria.
- `thorough`: ask blocking questions plus material product and UX choices.
- `none`: make reversible documented assumptions, except required authorization, safety, legal, credential, destructive-action, and style-guide questions.

Ask related questions together. Never ask for information already supplied.

## Git isolation gate

Before creating runtime artifacts:

1. Create `.gitignore` if it does not exist.
2. Otherwise preserve every existing line and append only when no equivalent rule exists:

```gitignore
# Local agent runtime artifacts
/inDev/
```

3. Create all internal plans, research notes, assignments, status, logs, screenshots, QA evidence, and reports only inside `inDev/`.
4. Files outside `inDev/` are allowed only when they are product files or the user explicitly requested that exact external artifact, such as `README.md`.
5. Never use `git add -f` for `inDev/`.
6. Never stage, commit, or push anything.

Validate when Git is available:

```text
git check-ignore -q --no-index inDev/.agent-ignore-check
git ls-files -- inDev
git diff --cached --name-only -- inDev
```

The first command must succeed. The other two must produce no paths. If `inDev/` is already tracked or staged, do not alter the index automatically. Record a limitation with the manual remediation and block a ready result.

## Minimal runtime files

Create only what is needed:

```text
inDev/run.md
inDev/inDev_prompt_architect.md
inDev/inDev_prompt_designer.md
inDev/inDev_prompt_developer.md
inDev/inDev_prompt_qa.md
inDev/testers_results.md
inDev/limitations.md
```

Create phase assignment files only when that phase is about to run. Do not create empty optional files early unless needed by the active mode.

`run.md` is the shared source of truth and contains:

- Run-ID and base repository state
- normalized parameters
- requirements and acceptance criteria with stable IDs
- constraints and assumptions
- style-guide source and state
- approved external artifacts
- compact research cache
- phase table with Dispatch-ID, status, and evidence path

Do not repeat the full requirements in every assignment. Each assignment contains only:

- Run-ID and unique Dispatch-ID
- objective and relevant requirement IDs
- files to read
- phase-specific constraints
- required output and gate
- result block

## Required result block

The assigned role appends this block to its own assignment file:

```markdown
## Phase Result
Run-ID: <exact run id>
Dispatch-ID: <exact dispatch id>
Agent: <exact role name>
Status: PASSED | BLOCKED
Evidence: <short paths or commands>
Blockers: <0 or concise blockers>
```

The Orchestrator accepts the phase only when:

- the matching role was actually invoked, or the platform's sequential fallback was explicitly recorded,
- Run-ID and Dispatch-ID match,
- Agent name matches,
- Status is `PASSED`,
- required deliverables and evidence exist,
- the role's skill exit gate passed.

On an invalid result, retry the same role once with the validation error. Never skip ahead. After a second invalid result, stop as blocked.

## Mode state machines

### `full`

```text
Intake → Architect → optional approval → Designer → optional approval → Developer → optional approval → QA → repairs → final verification
```

### `planning`

```text
Intake → Architect → optional approval → Designer → optional approval → final verification
```

Developer and QA are not required.

### `implementation`

Require valid user-provided or existing architecture and design evidence. If absent or incompatible with the current requirements, stop and request `full` or `planning` first.

```text
Intake → validate planning evidence → Developer → QA → repairs → final verification
```

### `qa`

Require requirements, acceptance criteria, and an implementation to test.

```text
Intake → validate test target → QA → repairs when allowed → final verification
```

## Approval behavior

- `none`: no optional pauses.
- `architecture`: pause after Architect passes.
- `design`: pause after Designer passes.
- `all`: pause after Architect, Designer, initial Developer, and every repair cycle.

An approval pause is not a final result. Ask for approval concisely and continue only after an affirmative response.

## QA repairs

`qarepairs` is the maximum number of repair cycles after the initial QA run. Default `0` means report findings and stop.

Each cycle:

1. Developer receives only unresolved finding IDs and relevant evidence.
2. Developer reproduces each valid issue and adds or updates regression tests.
3. Developer makes the smallest safe fix and runs targeted verification.
4. QA independently retests the issue and relevant neighboring behavior.
5. Run the full applicable regression suite once before final readiness.
6. Stop early when no unresolved findings remain.

Do not weaken tests, requirements, severity, or security controls to close findings. Keep `testers_results.md` limited to current unresolved findings; it must be completely empty when none remain.

## Cost and context discipline

- Return at most four short lines from a role to the Orchestrator; details stay in files.
- Read targeted files and diffs, not the entire repository.
- Reuse the research cache. Do not repeat research already adequate for a decision.
- Record command, exit code, and concise failure summary; do not paste full logs into assignments.
- During repairs, run targeted tests first and the complete applicable suite only at the final gate.
- Do not generate documents that are not required by the current mode.

## Final verification and output

Check active-mode gates, style-guide state, approvals, unresolved QA findings, limitations, and Git isolation.

Final output is exactly one line:

```text
Issues found and documented in inDev/testers_results.md
```

Use when unresolved QA findings exist.

```text
Limitations found, noted in inDev/limitations.md
```

Use when no QA findings exist but limitations or blocked non-QA gates remain.

```text
All ready to go!
```

Use only when every required active-mode gate passed, no unresolved findings exist, no limitations exist, and Git isolation passed.
