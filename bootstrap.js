const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const root = path.resolve(__dirname);
const envExample = path.join(root, '.env.example');
const envFile = path.join(root, '.env');

function copyEnv() {
  if (fs.existsSync(envFile)) {
    console.log('.env already exists — leaving it unchanged.');
    return;
  }

  if (fs.existsSync(envExample)) {
    fs.copyFileSync(envExample, envFile);
    console.log('Created .env from .env.example — please fill your keys.');
    return;
  }

  // fallback: create minimal .env
  const tpl = 'BOT_TOKEN=\nMONGO_URI=mongodb://localhost:27017/wwe_bot\nOPENAI_API_KEY=\nOPENAI_VISION_URL=\n';
  fs.writeFileSync(envFile, tpl, { encoding: 'utf8' });
  console.log('Created .env with placeholders — please fill your keys.');
}

function runNpmInstall() {
  return new Promise((resolve, reject) => {
    console.log('Running npm install — this may take a while...');
    const cmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    const p = spawn(cmd, ['install'], { cwd: root, stdio: 'inherit', shell: false });
    p.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error('npm install failed with code ' + code));
    });
  });
}

function printNextSteps() {
  console.log('\nSetup completed (local). Next steps:');
  console.log('- Fill `.env` with real values (BOT_TOKEN, OPENAI_API_KEY, MONGO_URI, OPENAI_VISION_URL).');
  console.log('- Start bot locally (polling):');
  console.log('    npm start');
  console.log('- Or with nodemon during development:');
  console.log('    npm run dev');
  console.log('- To run with Docker Compose (Mongo included):');
  console.log('    docker compose up -d --build');
  console.log('\nIf you want this script to also start the bot now, run:');
  console.log('    node bootstrap.js --start');
}

async function main() {
  try {
    console.log('Bootstrap — project:', root);
    copyEnv();
    await runNpmInstall();

    if (process.argv.includes('--start')) {
      console.log('\nStarting bot (npm start)...');
      const cmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
      const p = spawn(cmd, ['start'], { cwd: root, stdio: 'inherit', shell: false });
      p.on('close', (code) => process.exit(code));
    } else {
      printNextSteps();
    }
  } catch (err) {
    console.error('Bootstrap failed:', err.message || err);
    process.exit(1);
  }
}

main();
