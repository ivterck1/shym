const { spawnSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const root = path.resolve(__dirname, '..');
fs.mkdirSync(path.join(root, 'css'), { recursive: true });
for (const page of ['index', 'faq', 'privacy']) {
  const result = spawnSync(process.execPath, [
    require.resolve('tailwindcss/lib/cli.js'),
    '--config', 'scripts/tailwind-' + page + '.config.cjs',
    '--input', 'scripts/tailwind-input.css',
    '--output', 'css/tailwind-' + page + '.min.css',
    '--minify'
  ], { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status || 1);
}
