import type { SpecAnswers } from '../lib/types.js';
import { titleize } from '../lib/slug.js';

export function renderEvalCriteria(a: SpecAnswers): string {
  return `# Eval Criteria — ${titleize(a.featureName)}

_The machine-readable contract. These thresholds gate CI. A PR that drops below any threshold fails the build._

---

## Metrics & thresholds

| Metric | What it measures | Threshold | Fails CI? |
|--------|------------------|-----------|-----------|
| **accuracy** | Token F1 overlap vs golden answers (SQuAD metric) | ≥ ${a.accuracyThreshold} | Yes |
| **groundedness** | Fraction of answer sentences supported by retrieved context | ≥ ${a.groundednessThreshold} | Yes |
| **latency_p95** | 95th percentile end-to-end latency | ≤ ${a.latencyP95Ms}ms | Yes |
| **cost_per_query** | Average LLM cost per query | ≤ $${a.costPerQueryUsd} | Yes |
| **faithfulness** | Answer does not contradict context | ≥ ${a.groundednessThreshold} | Warn |

---

## Two-tier eval strategy

**Tier 1 — every PR (fast, free):**
Heuristic evaluators (no LLM calls). Token-overlap accuracy, sentence-overlap groundedness, latency, cost. Runs in < 30s. $0.

**Tier 2 — weekly + before releases (comprehensive):**
LLM-as-judge on a larger test set. Catches subtle hallucinations the heuristics miss. ~$2–5/run.

> Why two tiers? You want evals on every PR (so cheap they're free), but you also want the depth of an LLM judge (too expensive for every PR). See [ADR: eval strategy](https://github.com/ruchit07/ai-native-app-blueprint/blob/main/adr/0004-eval-strategy.md).

---

## Running the evals

\`\`\`bash
# Tier 1 — heuristic, runs in CI
npx ai-evals run ./test-cases.json --thresholds ./eval-criteria.json

# Tier 2 — LLM judge (set EVAL_LLM_JUDGE=true)
EVAL_LLM_JUDGE=true npx ai-evals run ./test-cases.json
\`\`\`

---

## Threshold rationale

_Document WHY each threshold is set where it is. "We picked 0.85" is not a rationale; "0.85 because below that users start re-asking the question, per our March user test" is._

- **accuracy ≥ ${a.accuracyThreshold}:** _(rationale)_
- **groundedness ≥ ${a.groundednessThreshold}:** _(rationale)_
- **latency p95 ≤ ${a.latencyP95Ms}ms:** _(rationale — e.g. streaming UX feels broken above this)_
- **cost ≤ $${a.costPerQueryUsd}:** _(rationale — e.g. unit economics at projected volume)_
`;
}

export function renderEvalCriteriaJson(a: SpecAnswers): string {
  return JSON.stringify(
    {
      suite: a.slug,
      thresholds: {
        accuracy: a.accuracyThreshold,
        groundedness: a.groundednessThreshold,
        latencyP95Ms: a.latencyP95Ms,
        costPerQueryUsd: a.costPerQueryUsd,
      },
      failOnRegression: true,
    },
    null,
    2,
  );
}
