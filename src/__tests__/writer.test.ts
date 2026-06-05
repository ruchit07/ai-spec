import { describe, it, expect, afterEach } from 'vitest';
import { rmSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { writeFiles } from '../lib/writer.js';
import type { GeneratedFile } from '../lib/types.js';

const testBase = join(tmpdir(), 'ai-spec-test');

const files: GeneratedFile[] = [
  { path: 'spec.md', content: '# Spec' },
  { path: 'test-cases.json', content: '[]' },
];

afterEach(() => {
  rmSync(testBase, { recursive: true, force: true });
});

describe('writeFiles', () => {
  it('writes all files into baseDir/slug/', () => {
    const result = writeFiles(testBase, 'my-feature', files);
    expect(result.written).toHaveLength(2);
    expect(existsSync(join(testBase, 'my-feature', 'spec.md'))).toBe(true);
    expect(readFileSync(join(testBase, 'my-feature', 'spec.md'), 'utf8')).toBe('# Spec');
  });

  it('skips existing files without force', () => {
    writeFiles(testBase, 'my-feature', files);
    const result = writeFiles(testBase, 'my-feature', files);
    expect(result.written).toHaveLength(0);
    expect(result.skipped).toHaveLength(2);
  });

  it('overwrites existing files with force', () => {
    writeFiles(testBase, 'my-feature', files);
    const result = writeFiles(testBase, 'my-feature', files, true);
    expect(result.written).toHaveLength(2);
    expect(result.skipped).toHaveLength(0);
  });
});
