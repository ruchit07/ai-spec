// Programmatic API — for using ai-spec inside other tools
export { generateFiles } from './lib/generator.js';
export { writeFiles } from './lib/writer.js';
export { slugify, titleize } from './lib/slug.js';
export { FEATURE_KINDS } from './lib/types.js';
export type {
  SpecAnswers,
  GeneratedFile,
  TestCase,
  FeatureKind,
} from './lib/types.js';
