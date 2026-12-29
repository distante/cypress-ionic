import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { relative, sep } from 'node:path';
import test from 'node:test';

test('E2E coverage includes executed library code only', () => {
  const report = JSON.parse(
    readFileSync('coverage/coverage-final.json', 'utf8'),
  );
  const covered = new Set();

  for (const [file, { f }] of Object.entries(report)) {
    const path = relative(process.cwd(), file).split(sep).join('/');
    assert.match(path, /^src\/.*\.ts$/);

    if (Object.values(f).some((hits) => hits > 0)) {
      covered.add(path);
    }
  }

  assert.ok(covered.has('src/components/button.ts'), 'missing button coverage');
  assert.ok(
    covered.has('src/helpers/get-from-supported-selector.ts'),
    'missing selector coverage',
  );
});
