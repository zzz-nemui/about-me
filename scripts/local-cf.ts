import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { localCloudflareStatePath } from './local-cloudflare-state.ts';

const manifest = new URL(import.meta.resolve('cf/package.json'));
const { bin } = JSON.parse(readFileSync(manifest, 'utf8')) as { bin: { cf: string } };
const cli = fileURLToPath(new URL(bin.cf, manifest));
const statePath = localCloudflareStatePath(process.cwd());

const result = spawnSync(process.execPath, [cli, ...process.argv.slice(2), '--persist-to', statePath], {
  stdio: 'inherit',
});

if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
