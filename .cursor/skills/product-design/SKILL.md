---
name: product-design
description: Creates implementation-ready UX and visual design specifications, including flows, states, accessibility, responsive behavior, and design-system decisions. Use only for the Designer phase.
user-invocable: false
---

# Product Design

## Process

1. Read `inDev/run.md`, the passed architect assignment, and the current designer assignment.
2. Identify target users, jobs, primary journeys, information hierarchy, platform constraints, and UX risks.
3. Reuse architecture and research evidence. Research comparable patterns only when design guidance is missing and `research` permits it.
4. Define only what the product needs:
   - navigation and user flows,
   - screens or views,
   - component inventory,
   - content hierarchy and labels,
   - interaction behavior,
   - loading, empty, success, validation, error, offline, and permission states,
   - responsive behavior,
   - keyboard and assistive-technology behavior,
   - design tokens for color, type, spacing, radius, elevation, and motion when applicable.
5. Avoid copying a competitor. Extract conventions and explain the choice.
6. Map every relevant UX requirement ID to a flow, component, state, or explicit no-impact decision.
7. For non-visual or backend-only work, perform a short design-impact assessment instead of inventing UI work.

## Deliverable

Write the specification directly into `inDev/inDev_prompt_designer.md` under `## Design Deliverable`. Prefer concise tables and Mermaid flows over repeated prose. Include:

- design principles,
- user flows,
- screen/view matrix,
- component and state matrix,
- responsive rules,
- accessibility acceptance criteria,
- tokens or references to an existing design system,
- requirement traceability,
- developer and QA gates.

## Anti-rationalization

- A happy-path mockup is not a complete design.
- “Use standard accessibility” is not testable.
- Visual polish does not override clarity or usability.
- Missing user input is not permission to invent product scope.

## Exit gate

Mark `PASSED` only when all user-facing requirements have implementable behavior, all relevant states are defined, accessibility and responsiveness are testable, and the Developer does not need to guess material design decisions.
