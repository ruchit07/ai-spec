import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import type { GeneratedFile } from './types.js';

export interface WriteResult {
  written: string[];
  skipped: string[];
}

/**
 * Writes generated files into <baseDir>/<slug>/.
 * Refuses to overwrite existing files unless `force` is set.
 */
export function writeFiles(
  baseDir: string,
  slug: string,
  files: GeneratedFile[],
  force = false,
): WriteResult {
  const targetDir = join(baseDir, slug);
  const written: string[] = [];
  const skipped: string[] = [];

  for (const file of files) {
    const fullPath = join(targetDir, file.path);
    if (existsSync(fullPath) && !force) {
      skipped.push(fullPath);
      continue;
    }
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, file.content, 'utf8');
    written.push(fullPath);
  }

  return { written, skipped };
}
