import { spawn } from 'node:child_process';

const server = spawn(
  process.execPath,
  ['--env-file-if-exists=.env.local', '--env-file-if-exists=.env', '--import', './server/instrument.mjs', 'server/index.mjs'],
  {
    env: { ...process.env, HOST: '127.0.0.1', PORT: '3001' },
    stdio: 'inherit',
  },
);
const vite = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', '--host=127.0.0.1', '--port=3000', '--strictPort'],
  { stdio: 'inherit' },
);

function stop(code) {
  process.exitCode = code;
  for (const child of [server, vite]) child.kill();
}

for (const child of [server, vite]) {
  child.on('error', (error) => {
    console.error(error);
    stop(1);
  });
  child.on('exit', (code) => {
    if (process.exitCode === undefined) stop(code ?? 1);
  });
}

process.on('SIGINT', () => stop(130));
process.on('SIGTERM', () => stop(143));
