import { createHash } from 'node:crypto';
import { realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

export function localCloudflareStatePath(
  projectRoot: string,
  configuredPath = process.env.CLOUDFLARE_LOCAL_STATE_DIR,
): string {
  if (configuredPath) return resolve(projectRoot, configuredPath);

  const checkout = createHash('sha256').update(realpathSync(projectRoot)).digest('hex');
  return join(homedir(), '.local', 'state', 'mathematical-engineers-survival-kit', checkout);
}
