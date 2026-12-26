import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

function git(args, options = {}) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
    stdio: options.inherit ? 'inherit' : ['ignore', 'pipe', 'pipe'],
    ...options,
  });
}

function gitInRepo(root, args, options = {}) {
  return git(['-c', `safe.directory=${root}`, ...args], { cwd: root, ...options });
}

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function workingTreeState(root) {
  return gitInRepo(root, ['status', '--porcelain', '-z']);
}

function parseChanges(raw) {
  const fields = raw.split('\0').filter(Boolean);
  const changes = [];

  for (let i = 0; i < fields.length;) {
    const status = fields[i++];
    const firstPath = fields[i++];
    if (!firstPath) break;
    const renamed = status.startsWith('R') || status.startsWith('C');
    const secondPath = renamed ? fields[i++] : undefined;
    changes.push({ status: status[0], path: secondPath ?? firstPath, oldPath: secondPath ? firstPath : undefined });
  }

  return changes;
}

function pathLabel(path) {
  const file = path.split(/[\\/]/).at(-1) ?? path;
  const stem = file.replace(/\.[^.]+$/, '') || file;
  const words = stem
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b(batch)\s*(\d+)\b/gi, '$1 $2')
    .toLowerCase()
    .trim();

  if (/^render batch \d+$/.test(words)) return `${words.replace('render ', '')} renderer`;
  if (['index', 'main', 'app'].includes(words)) return words;
  return words;
}

function chooseType(changes, diff) {
  const paths = changes.map(({ path }) => path.toLowerCase());
  const all = (pattern) => paths.every((path) => pattern.test(path));
  const text = diff.toLowerCase();

  if (all(/(^|\/)(readme|license|changelog|[^/]+\.md|[^/]+\.txt)$/)) return 'docs';
  if (all(/(^|\/)(test|tests|__tests__|spec)(\/|\.|$)|\.(test|spec)\.[^/]+$/)) return 'test';
  if (all(/(^|\.)(github|gitlab)(\/|$)|(^|\/)(ci|workflow)(\/|$)/)) return 'ci';
  if (all(/(^|\/)(package\.json|[^/]*lock[^/]*|tsconfig[^/]*\.json)$/)) return 'build';
  if (all(/\.(css|scss|sass|less)$/)) return 'style';
  if (/\b(refactor|restructure)\b/.test(text)) return 'refactor';
  if (/\b(performance|optimi[sz]|speed up)\b/.test(text)) return 'perf';
  if (/\b(bug|fix|regression|incorrect|crash|prevent)\b/.test(text)) return 'fix';
  if (changes.some(({ status }) => status === 'A') && paths.some((path) => /\.(mjs|cjs|js|ts|tsx|jsx|py|go|rs)$/.test(path))) return 'feat';
  if (paths.some((path) => /\.(mjs|cjs|js|ts|tsx|jsx|py|go|rs)$/.test(path))) return 'feat';
  return 'chore';
}

function makeMessage(changes, diff) {
  const type = chooseType(changes, diff);
  const directories = changes.map(({ path }) => path.split(/[\\/]/).slice(0, -1).join('/')).filter(Boolean);
  const commonDirectory = directories.length > 0 && directories.every((directory) => directory === directories[0])
    ? directories[0].split('/').at(-1)
    : undefined;
  const scope = commonDirectory?.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  const counts = changes.reduce((result, change) => {
    result[change.status] = (result[change.status] ?? 0) + 1;
    return result;
  }, {});

  let verb = 'update';
  if (Object.keys(counts).length === 1) {
    if (counts.A) verb = 'add';
    else if (counts.D) verb = 'remove';
    else if (counts.R) verb = 'rename';
  }

  const labels = [...new Set(changes.map(({ path }) => pathLabel(path)).filter(Boolean))];
  let subject = labels.length === 1
    ? `${verb} ${labels[0]}`
    : `${verb} ${labels.slice(0, 2).join(' and ')}${labels.length > 2 ? ` and ${labels.length - 2} more` : ''}`;
  if (subject.length > 60) subject = `${verb} ${changes.length} related files`;

  return `${type}${scope ? `(${scope})` : ''}: ${subject}`;
}

function formatError(error) {
  const stderr = error?.stderr?.toString()?.trim();
  const stdout = error?.stdout?.toString()?.trim();
  return [stderr, stdout].filter(Boolean).join('\n') || error?.message || String(error);
}

async function commitChanges(root) {
  if (existsSync(join(root, '.git', 'index.lock'))) {
    return 'locked';
  }

  let changes;
  let diff = '';
  try {
    // Stage tracked and untracked changes so `npm run commit` / `bun commit` is a complete, one-step flow.
    gitInRepo(root, ['add', '-A']);
    changes = parseChanges(gitInRepo(root, ['diff', '--cached', '--name-status', '-z']));
    if (changes.length === 0) return 'clean';
    try {
      diff = gitInRepo(root, [
        'diff', '--cached', '--no-ext-diff', '--unified=0', '--',
        '*.mjs', '*.cjs', '*.js', '*.ts', '*.tsx', '*.jsx', '*.py', '*.go', '*.rs',
      ]);
    } catch {
      diff = '';
    }
    // Only fail on merge conflict markers; ignore harmless trailing whitespace in generated assets (SVG, CSV, JSON).
    gitInRepo(root, [
      '-c', 'core.whitespace=-blank-at-eol,-blank-at-eof,-space-before-tab,-indent-with-non-tab,-cr-at-eol',
      'diff', '--cached', '--check',
    ]);
  } catch (error) {
    console.error(`Gagal menyiapkan commit:\n${formatError(error)}`);
    return 'failed';
  }

  const message = makeMessage(changes, diff);
  console.log(`Commit otomatis: ${message}`);
  console.log(`${changes.length} file di-stage.`);

  try {
    gitInRepo(root, ['commit', '-m', message], { stdio: 'inherit' });
    console.log('Menunggu perubahan berikutnya. Tekan Ctrl+C untuk berhenti.');
    return 'committed';
  } catch (error) {
    console.error(`Gagal menjalankan git commit:\n${formatError(error)}`);
    return 'failed';
  }
}

async function main() {
  let root;
  try {
    root = git(['-c', 'safe.directory=*', 'rev-parse', '--show-toplevel']).trim();
  } catch {
    console.error('Gagal menemukan repository Git. Jalankan perintah ini dari dalam repository.');
    process.exitCode = 1;
    return;
  }

  if (process.argv.includes('--once')) {
    const result = await commitChanges(root);
    if (result === 'failed') process.exitCode = 1;
    return;
  }

  console.log('Pemantau commit aktif. Tekan Ctrl+C untuk berhenti.');
  let lastState;
  let failedState;
  let changedAt = 0;
  try {
    while (true) {
      const state = workingTreeState(root);
      if (!state) {
        lastState = undefined;
        failedState = undefined;
        changedAt = 0;
      } else if (state !== lastState) {
        lastState = state;
        changedAt = Date.now();
        if (state !== failedState) {
          failedState = undefined;
        }
      }

      if (state && state !== failedState && Date.now() - changedAt >= 2000) {
        const result = await commitChanges(root);
        if (result === 'committed' || result === 'clean') {
          lastState = undefined;
          failedState = undefined;
          changedAt = 0;
        } else if (result === 'locked') {
          changedAt = Date.now();
        } else {
          failedState = workingTreeState(root);
          lastState = failedState;
          changedAt = 0;
        }
      }

      await sleep(1000);
    }
  } catch (error) {
    console.error(formatError(error));
    process.exitCode = 1;
  }
}

await main();
