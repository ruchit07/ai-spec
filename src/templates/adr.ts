import type { SpecAnswers } from '../lib/types.js';
import { titleize } from '../lib/slug.js';

export function renderAdr(a: SpecAnswers): string {
  const date = new Date().toISOString().split('T')[0];
  return `# ADR-0001: ${titleize(a.featureName)} — Architecture

**Status:** Proposed
**Date:** ${date}
**Deciders:** ${a.owner}

---

## Context

_What is the situation that forces a decision? What constraints apply (team size, latency budget, data residency, existing systems)?_

This feature is a **${a.kind}** capability. Key constraints from the spec:
- Latency p95 ≤ ${a.latencyP95Ms}ms
- Cost per query ≤ $${a.costPerQueryUsd}
- Primary provider: ${a.primaryProvider}

## Decision

_What did you decide, stated plainly? (e.g. "Use pgvector, not Pinecone." "Use a modular monolith, not microservices.")_

TODO.

## Consequences

**Good:**
- _(what this buys you)_

**Bad:**
- _(what you give up — every decision has a cost; name it)_

## Rejected alternatives

_For each alternative you seriously considered, say what it was and why you rejected it. This is the most valuable section — it shows the decision was reasoned, not defaulted._

**Alternative A:** _(what it was)_ — Rejected because _(reason)_.

**Alternative B:** _(what it was)_ — Rejected because _(reason)_.

## When to revisit

_Under what conditions does this decision stop being correct? (e.g. "Revisit when we exceed 5M vectors" or "when the team grows past 20 engineers.")_

TODO.

---

_ADR format from [ai-native-app-blueprint](https://github.com/ruchit07/ai-native-app-blueprint/tree/main/adr). Why ADRs: [Architecture Decision Records People Actually Maintain](https://ruchitsuthar.com/blog/software-architecture/architecture-decision-records-people-maintain/)._
`;
}
