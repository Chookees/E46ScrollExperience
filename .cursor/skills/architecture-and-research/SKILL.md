---
name: architecture-and-research
description: Produces requirement-traceable, secure, scalable architecture and technology decisions with proportionate research and explicit trade-offs. Use only for the Architect phase.
user-invocable: false
---

# Architecture and Research

## Process

1. Read `inDev/run.md` and the current architect assignment first.
2. Inspect only repository areas relevant to the requirement IDs in scope.
3. Identify functional requirements, quality attributes, constraints, trust boundaries, and unknowns.
4. Quantify load, data volume, latency, availability, recovery, and growth only when relevant. Label estimates and assumptions.
5. Prefer the simplest architecture that meets current and credible near-term needs. Do not introduce distributed components without a demonstrated need.
6. Evaluate important decisions as trade-offs, including:
   - performance versus scalability,
   - latency versus throughput,
   - availability versus consistency,
   - build versus buy,
   - operational simplicity versus flexibility,
   - cost versus resilience.
7. Define:
   - system boundaries and components,
   - technology stack and rationale,
   - data model and lifecycle,
   - interfaces and integration contracts,
   - authentication, authorization, secrets, and threat boundaries,
   - failure handling, recovery, observability, deployment, and migration,
   - test strategy and measurable architecture acceptance criteria.
8. Map every relevant requirement ID to an architecture decision or explicitly state why no architecture action is needed.

## Research policy

- `off`: use repository evidence and stable knowledge only; state reduced confidence for mutable decisions.
- `auto`: research only mutable, unfamiliar, security-sensitive, or materially consequential decisions.
- `deep`: compare up to three serious alternatives for each major decision.

Use official documentation, standards, and primary sources first. Store concise findings, source, and retrieval date in the research cache in `inDev/run.md`. Reuse existing findings. Stop researching when evidence is sufficient to decide.

## Deliverable

Write the architecture plan directly into `inDev/inDev_prompt_architect.md` under `## Architecture Deliverable`. Keep it implementation-ready but concise:

- context and assumptions,
- architecture diagram in Mermaid when useful,
- selected stack,
- components and responsibilities,
- data and API contracts,
- security model,
- scalability and failure model,
- deployment and observability,
- decision table with alternatives and trade-offs,
- requirement traceability,
- developer and QA gates.

## Anti-rationalization

- “Modern” is not evidence of suitability.
- “Scalable” without load assumptions is meaningless.
- Microservices, queues, caches, and sharding are not defaults.
- A stack choice without rejected alternatives is incomplete when alternatives materially differ.
- Research is not complete until it supports a decision.

## Exit gate

Mark `PASSED` only when all relevant requirements are covered, critical assumptions are explicit, security and failure boundaries are defined, decisions are implementable, and evidence is sufficient for the configured research depth.
