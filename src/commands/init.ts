import prompts from 'prompts';
import pc from 'picocolors';
import { slugify, titleize } from '../lib/slug.js';
import { generateFiles } from '../lib/generator.js';
import { writeFiles } from '../lib/writer.js';
import { FEATURE_KINDS, type SpecAnswers, type FeatureKind } from '../lib/types.js';

export interface InitOptions {
  name?: string | undefined;
  dir?: string | undefined;
  kind?: FeatureKind | undefined;
  yes?: boolean | undefined;       // skip prompts, use defaults
  force?: boolean | undefined;     // overwrite existing files
}

const DEFAULTS = {
  latencyP95Ms: 2000,
  costPerQueryUsd: 0.005,
  accuracyThreshold: 0.8,
  groundednessThreshold: 0.85,
  primaryProvider: 'openai' as const,
  owner: '@you',
};

export async function runInit(options: InitOptions): Promise<number> {
  let featureName = options.name?.trim() ?? '';
  let kind = options.kind;

  // Non-interactive mode (--yes) requires a name
  if (options.yes) {
    if (!featureName) {
      console.error(pc.red('Error: --yes requires a feature name. Usage: ai-spec init "name" --yes'));
      return 1;
    }
    kind = kind ?? 'rag';
  } else {
    // Interactive prompts
    const responses = await prompts(
      [
        {
          type: featureName ? null : 'text',
          name: 'featureName',
          message: 'Feature name',
          validate: (v: string) => (v.trim().length > 0 ? true : 'Required'),
        },
        {
          type: kind ? null : 'select',
          name: 'kind',
          message: 'What kind of AI feature?',
          choices: FEATURE_KINDS.map((k) => ({ title: `${k.title} — ${k.description}`, value: k.value })),
          initial: 0,
        },
        {
          type: 'text',
          name: 'problem',
          message: 'Problem statement (one sentence — what user problem does this solve?)',
          validate: (v: string) => (v.trim().length > 0 ? true : 'Required'),
        },
        {
          type: 'select',
          name: 'primaryProvider',
          message: 'Primary LLM provider',
          choices: [
            { title: 'OpenAI', value: 'openai' },
            { title: 'Anthropic', value: 'anthropic' },
            { title: 'Other', value: 'other' },
          ],
          initial: 0,
        },
        {
          type: 'number',
          name: 'latencyP95Ms',
          message: 'Max latency p95 (ms)',
          initial: DEFAULTS.latencyP95Ms,
        },
        {
          type: 'number',
          name: 'costPerQueryUsd',
          message: 'Max cost per query (USD, e.g. 0.005)',
          initial: DEFAULTS.costPerQueryUsd,
          float: true,
        },
        {
          type: 'text',
          name: 'owner',
          message: 'Owner (your handle)',
          initial: DEFAULTS.owner,
        },
      ],
      {
        onCancel: () => {
          console.log(pc.yellow('\nCancelled.'));
          process.exit(130);
        },
      },
    );

    featureName = featureName || responses.featureName;
    kind = kind ?? responses.kind;

    const slug = slugify(featureName);
    const answers: SpecAnswers = {
      featureName,
      slug,
      kind: kind ?? 'rag',
      problem: responses.problem,
      primaryProvider: responses.primaryProvider ?? DEFAULTS.primaryProvider,
      latencyP95Ms: responses.latencyP95Ms ?? DEFAULTS.latencyP95Ms,
      costPerQueryUsd: responses.costPerQueryUsd ?? DEFAULTS.costPerQueryUsd,
      accuracyThreshold: DEFAULTS.accuracyThreshold,
      groundednessThreshold: DEFAULTS.groundednessThreshold,
      owner: responses.owner ?? DEFAULTS.owner,
    };

    return write(answers, options);
  }

  // Non-interactive path
  const slug = slugify(featureName);
  const answers: SpecAnswers = {
    featureName,
    slug,
    kind: kind ?? 'rag',
    problem: `TODO: describe the user problem that "${titleize(featureName)}" solves.`,
    primaryProvider: DEFAULTS.primaryProvider,
    latencyP95Ms: DEFAULTS.latencyP95Ms,
    costPerQueryUsd: DEFAULTS.costPerQueryUsd,
    accuracyThreshold: DEFAULTS.accuracyThreshold,
    groundednessThreshold: DEFAULTS.groundednessThreshold,
    owner: DEFAULTS.owner,
  };

  return write(answers, options);
}

function write(answers: SpecAnswers, options: InitOptions): number {
  const baseDir = options.dir ?? 'specs';
  const files = generateFiles(answers);
  const result = writeFiles(baseDir, answers.slug, files, options.force ?? false);

  console.log('');
  console.log(pc.green(pc.bold(`✓ Spec scaffolded: ${baseDir}/${answers.slug}/`)));
  console.log('');
  for (const path of result.written) {
    console.log(`  ${pc.green('created')}  ${path}`);
  }
  for (const path of result.skipped) {
    console.log(`  ${pc.yellow('skipped')}  ${path} ${pc.dim('(exists — use --force to overwrite)')}`);
  }

  console.log('');
  console.log(pc.bold('Next steps:'));
  console.log(`  1. Fill in ${pc.cyan(`${baseDir}/${answers.slug}/spec.md`)} — input/output contract, acceptance criteria`);
  console.log(`  2. Replace the seed cases in ${pc.cyan('test-cases.json')} with real user questions`);
  console.log(`  3. Write the decision in ${pc.cyan('adr.md')} once you've chosen an approach`);
  console.log(`  4. Wire ${pc.cyan('eval-criteria.json')} into CI`);
  console.log('');
  console.log(pc.dim('Method: https://ruchitsuthar.com/blog/developer-productivity/ai-driven-development-spec-first-workflow/'));
  console.log('');

  return result.skipped.length > 0 && !options.force ? 0 : 0;
}
