#!/usr/bin/env node
import { Command } from 'commander';
import pc from 'picocolors';
import { runInit } from './commands/init.js';
import type { FeatureKind } from './lib/types.js';

const program = new Command();

program
  .name('ai-spec')
  .description('Scaffold a production-grade AI feature spec before you write a line of code')
  .version('1.0.0');

program
  .command('init')
  .argument('[name]', 'feature name, e.g. "semantic search for support tickets"')
  .description('Create a new AI feature spec (spec, eval criteria, golden test cases, ADR)')
  .option('-d, --dir <dir>', 'output directory', 'specs')
  .option('-k, --kind <kind>', 'feature kind: rag | chat | classification | extraction | agent')
  .option('-y, --yes', 'skip prompts and use sensible defaults')
  .option('-f, --force', 'overwrite existing files')
  .action(async (name: string | undefined, opts: { dir: string; kind?: string; yes?: boolean; force?: boolean }) => {
    const code = await runInit({
      name,
      dir: opts.dir,
      kind: opts.kind as FeatureKind | undefined,
      yes: opts.yes,
      force: opts.force,
    });
    process.exit(code);
  });

program.addHelpText(
  'after',
  `
${pc.bold('Examples:')}
  $ ${pc.cyan('npx @ruchit07/ai-spec init "semantic search for support tickets"')}
  $ ${pc.cyan('ai-spec init "ticket classifier" --kind classification --yes')}
  $ ${pc.cyan('ai-spec init "support agent" -k agent -d ./ai-features')}

${pc.dim('Method: https://ruchitsuthar.com/blog/developer-productivity/ai-driven-development-spec-first-workflow/')}
`,
);

program.parseAsync(process.argv);
