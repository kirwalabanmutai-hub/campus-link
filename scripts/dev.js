// `npm run dev`: starts the Campus Connect API server and the Vite site together.
// The site proxies /api and /uploads to the server, so both must be running.
// Ctrl+C stops both.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const node = process.execPath;
const envFlag = existsSync(resolve(root, '.env')) ? ['--env-file=.env'] : [];

const procs = [
  ['server', [...envFlag, '--watch','server/index.js']],
  ['site', [resolve(root, 'node_modules/vite/bin/vite.js'), ...process.argv.slice(2)]],
].map(([name, args]) => {
  const p = spawn(node, args, { cwd: root, stdio: 'inherit' });
  p.on('exit', code => {
    console.log(`\n[${name}] stopped${code ? ` (exit code ${code})` : ''}. Stopping the rest.`);
    shutdown(code ?? 0);
  });
  return p;
});

let done = false;
function shutdown(code) {
  if (done) return;
  done = true;
  procs.forEach(p => { if (p.exitCode === null) p.kill(); });
  setTimeout(() => process.exit(code), 300);
}
process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
