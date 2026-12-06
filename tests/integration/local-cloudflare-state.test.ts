import assert from 'node:assert/strict';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { localCloudflareStatePath } from '../../scripts/local-cloudflare-state.ts';

const projectRoot = process.cwd();

test('uses a checkout-specific directory under the home directory by default', () => {
  const parent = join(homedir(), '.local', 'state', 'mathematical-engineers-survival-kit');
  const statePath = localCloudflareStatePath(projectRoot, '');
  assert.equal(dirname(statePath), parent);
  assert.notEqual(statePath, localCloudflareStatePath(join(projectRoot, 'tests'), ''));
});

test('resolves a configured persistence directory relative to the checkout', () => {
  assert.equal(
    localCloudflareStatePath(projectRoot, '.cloudflare/state'),
    join(projectRoot, '.cloudflare', 'state'),
  );
});
