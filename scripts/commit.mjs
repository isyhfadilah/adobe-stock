import { execFileSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

const allowedTypes = new Set([
  'build', 'chore', 'ci', 'docs', 'feat', 'fix', 'perf', 'refactor', 'revert', 'style', 'test',
]);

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

function isValidMessage(message) {
  const match = message.match(/^([a-z]+)(?:\(([a-z0-9._/-]+)\))?!?: (.+)$/);
  return Boolean(match && allowedTypes.has(match[1]) && match[3].trim().length >= 8 && !/[.!?]$/.test(match[3].trim()));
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

  let changes;
  let diff;
  try {
    changes = parseChanges(gitInRepo(root, ['diff', '--cached', '--name-status', '-z']));
    if (changes.length === 0) {
      console.error('Tidak ada perubahan yang di-stage. Pilih file dengan `git add`, lalu jalankan `bun commit` lagi.');
      process.exitCode = 1;
      return;
    }
    diff = gitInRepo(root, ['diff', '--cached', '--no-ext-diff', '--unified=0']);
    gitInRepo(root, ['diff', '--cached', '--check']);
  } catch (error) {
    console.error(error.stderr?.toString() || error.message);
    process.exitCode = 1;
    return;
  }

  let message = makeMessage(changes, diff);
  const readline = createInterface({ input: stdin, output: stdout });
  try {
    console.log(`Usulan commit: ${message}`);
    console.log(`${changes.length} file di-stage. Ketik Enter untuk commit, e untuk edit pesan, atau q untuk batal.`);
    const answer = (await readline.question('Pilihan: ')).trim();
    if (answer && !['e', 'q'].includes(answer.toLowerCase())) {
      console.error('Pilihan tidak dikenali; commit dibatalkan.');
      process.exitCode = 1;
      return;
    }
    if (answer.toLowerCase() === 'q') {
      console.log('Commit dibatalkan.');
      return;
    }
    if (answer.toLowerCase() === 'e') {
      message = (await readline.question('Pesan commit: ')).trim();
      if (!isValidMessage(message)) {
        console.error('Pesan tidak valid. Gunakan format Conventional Commit, contoh: feat(scope): add clear summary');
        process.exitCode = 1;
        return;
      }
    }
  } finally {
    readline.close();
  }

  try {
    gitInRepo(root, ['commit', '-m', message], { stdio: 'inherit' });
  } catch (error) {
    process.exitCode = error.status ?? 1;
  }
}

await main();
