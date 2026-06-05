import type { SpecAnswers, GeneratedFile } from './types.js';
import { renderSpec } from '../templates/spec.js';
import { renderEvalCriteria, renderEvalCriteriaJson } from '../templates/eval-criteria.js';
import { renderTestCases } from '../templates/test-cases.js';
import { renderAdr } from '../templates/adr.js';

/**
 * Pure function: given the answers, produce the list of files to write.
 * Kept pure (no fs) so it's trivial to unit test.
 */
export function generateFiles(answers: SpecAnswers): GeneratedFile[] {
  return [
    { path: 'spec.md', content: renderSpec(answers) },
    { path: 'eval-criteria.md', content: renderEvalCriteria(answers) },
    { path: 'eval-criteria.json', content: renderEvalCriteriaJson(answers) },
    { path: 'test-cases.json', content: renderTestCases(answers) },
    { path: 'adr.md', content: renderAdr(answers) },
  ];
}
