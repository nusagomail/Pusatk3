// Builds preview (workers.dev) and production variants cleanly, then runs the dist test suite.
import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';

function run(cmd, args, env = {}) {
  const e = { ...process.env, ...env };
  delete e.INCLUDE_FIXTURES;
  const r = spawnSync(cmd, args, { stdio: 'inherit', env: e, shell: process.platform === 'win32' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

for (const [url, outDir] of [
  ['https://pusatk3.abc.workers.dev', 'dist-preview'],
  ['https://pusatk3.id', 'dist'],
]) {
  rmSync(outDir, { recursive: true, force: true });
  run('npx', ['astro', 'build', '--outDir', outDir], { SITE_URL: url });
  run('node', ['scripts/gen-icons.mjs', outDir]);
}
run('npx', ['vitest', 'run', 'tests/dist']);
