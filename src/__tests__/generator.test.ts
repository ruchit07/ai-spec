import { describe, it, expect } from 'vitest';
import { generateFiles } from '../lib/generator.js';
import { slugify, titleize } from '../lib/slug.js';
import type { SpecAnswers } from '../lib/types.js';

const answers: SpecAnswers = {
  featureName: 'Semantic Search for Support Tickets',
  slug: 'semantic-search-for-support-tickets',
  kind: 'rag',
  problem: 'Support agents waste time searching old tickets.',
  primaryProvider: 'openai',
  latencyP95Ms: 2000,
  costPerQueryUsd: 0.005,
  accuracyThreshold: 0.8,
  groundednessThreshold: 0.85,
  owner: '@ruchit07',
};

describe('slugify', () => {
  it('converts a feature name to a slug', () => {
    expect(slugify('Semantic Search for Support Tickets')).toBe('semantic-search-for-support-tickets');
  });

  it('strips punctuation and collapses spaces', () => {
    expect(slugify('  RAG: the New!! Checklist  ')).toBe('rag-the-new-checklist');
  });

  it('handles already-slugged input', () => {
    expect(slugify('already-a-slug')).toBe('already-a-slug');
  });
});

describe('titleize', () => {
  it('title-cases a slug', () => {
    expect(titleize('semantic-search')).toBe('Semantic Search');
  });
});

describe('generateFiles', () => {
  it('generates exactly five files', () => {
    const files = generateFiles(answers);
    expect(files).toHaveLength(5);
    const paths = files.map((f) => f.path).sort();
    expect(paths).toEqual(['adr.md', 'eval-criteria.json', 'eval-criteria.md', 'spec.md', 'test-cases.json']);
  });

  it('embeds the thresholds into spec.md', () => {
    const spec = generateFiles(answers).find((f) => f.path === 'spec.md');
    expect(spec?.content).toContain('2000ms');
    expect(spec?.content).toContain('$0.005');
    expect(spec?.content).toContain('0.8');
  });

  it('produces valid JSON for eval-criteria.json', () => {
    const json = generateFiles(answers).find((f) => f.path === 'eval-criteria.json');
    const parsed = JSON.parse(json!.content) as { thresholds: { accuracy: number } };
    expect(parsed.thresholds.accuracy).toBe(0.8);
  });

  it('produces valid JSON test cases for the chosen kind', () => {
    const json = generateFiles(answers).find((f) => f.path === 'test-cases.json');
    const parsed = JSON.parse(json!.content) as Array<{ id: string }>;
    expect(parsed.length).toBeGreaterThan(0);
    expect(parsed[0]?.id).toContain('tc-');
  });

  it('generates different test cases for classification kind', () => {
    const classificationAnswers = { ...answers, kind: 'classification' as const };
    const json = generateFiles(classificationAnswers).find((f) => f.path === 'test-cases.json');
    const parsed = JSON.parse(json!.content) as Array<{ expected: { answer?: string } }>;
    expect(parsed.some((tc) => tc.expected.answer === 'positive')).toBe(true);
  });

  it('includes the feature name in the spec heading', () => {
    const spec = generateFiles(answers).find((f) => f.path === 'spec.md');
    expect(spec?.content).toContain('Semantic Search For Support Tickets');
  });
});
