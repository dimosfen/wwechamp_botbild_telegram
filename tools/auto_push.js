const { spawnSync } = require('child_process');
const chokidar = require('chokidar');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..');

// Configure what to watch — skip node_modules and .git
const watcher = chokidar.watch(['**/*'], {
  cwd: repoRoot,
  ignored: ['node_modules/**', '.git/**', '.env', 'index.html', 'text.txt'],
  ignoreInitial: true,
  persistent: true,
  depth: 5
});

let timer = null;
const DEBOUNCE_MS = 2000;

function git(cmd, args) {
  const res = spawnSync('git', [cmd, ...args], { cwd: repoRoot, shell: false, stdio: 'pipe' });
  return { code: res.status, stdout: res.stdout && res.stdout.toString(), stderr: res.stderr && res.stderr.toString() };
}

function checkAndPush() {
  // check for changes
  const status = git('status', ['--porcelain']);
  if (status.code !== 0) {
    console.error('git status failed:', status.stderr);
    return;
  }
  if (!status.stdout.trim()) {
    console.log(new Date().toISOString(), 'No changes to commit.');
    return;
  }

  console.log(new Date().toISOString(), 'Changes detected. Adding and pushing...');
  const add = git('add', ['-A']);
  if (add.code !== 0) return console.error('git add failed:', add.stderr);

  const message = `Auto update: ${new Date().toISOString()}`;
  const commit = git('commit', ['-m', message]);
  if (commit.code !== 0) {
    // if nothing to commit (race) — skip
    if (commit.stderr && commit.stderr.includes('nothing to commit')) {
      console.log('Nothing to commit after add.');
    } else {
      console.error('git commit failed:', commit.stderr);
      return;
    }
  }

  const push = git('push', ['-u', 'origin', 'main']);
  if (push.code !== 0) {
    console.error('git push failed:', push.stderr);
  } else {
    console.log('Pushed to origin/main');
  }
}

watcher.on('all', (event, p) => {
  console.log(new Date().toISOString(), event, p);
  if (timer) clearTimeout(timer);
  timer = setTimeout(checkAndPush, DEBOUNCE_MS);
});

console.log('Auto-push watcher started. Watching for changes...');
console.log('Ignored: node_modules, .git, .env, index.html, text.txt');
