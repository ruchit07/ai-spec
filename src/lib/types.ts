export type FeatureKind = 'rag' | 'chat' | 'classification' | 'extraction' | 'agent';

export interface SpecAnswers {
  featureName: string;
  slug: string;
  kind: FeatureKind;
  problem: string;
  primaryProvider: 'openai' | 'anthropic' | 'other';
  latencyP95Ms: number;
  costPerQueryUsd: number;
  accuracyThreshold: number;
  groundednessThreshold: number;
  owner: string;
}

export interface GeneratedFile {
  path: string;       // relative to the spec directory
  content: string;
}

export interface TestCase {
  id: string;
  input: {
    question: string;
    context?: string;
  };
  expected: {
    answer?: string;
    mustContain?: string[];
    mustNotContain?: string[];
  };
}

export const FEATURE_KINDS: Array<{ value: FeatureKind; title: string; description: string }> = [
  { value: 'rag', title: 'RAG / Q&A', description: 'Answer questions from a knowledge base' },
  { value: 'chat', title: 'Chat / Assistant', description: 'Conversational assistant, possibly with tools' },
  { value: 'classification', title: 'Classification', description: 'Categorise input into known labels' },
  { value: 'extraction', title: 'Extraction', description: 'Pull structured data from unstructured text' },
  { value: 'agent', title: 'Agent', description: 'Multi-step autonomous task execution' },
];
