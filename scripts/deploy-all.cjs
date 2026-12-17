const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const WORKSPACES_FILE = path.join(__dirname, 'workspaces.json');
const IDENTIFIERS_FILE = path.join(ROOT, 'src', 'constants', 'universal-identifiers.ts');

const args = process.argv.slice(2);
const onlyIdx = args.indexOf('--only');
const onlyRemote = onlyIdx !== -1 ? args[onlyIdx + 1] : null;
const skipPublish = args.includes('--skip-publish');

const workspaces = JSON.parse(fs.readFileSync(WORKSPACES_FILE, 'utf8'));
const originalIdentifiers = fs.readFileSync(IDENTIFIERS_FILE, 'utf8');

function run(cmd) {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { cwd: ROOT, stdio: 'inherit' });
}

try {
  const targets = onlyRemote
    ? workspaces.filter((w) => w.remote === onlyRemote)
    : workspaces;

  if (targets.length === 0) {
    console.error(`No matching workspace found for --only ${onlyRemote}`);
    process.exit(1);
  }

  for (const ws of targets) {
    console.log(`\n========================================`);
    console.log(`Deploying to ${ws.remote} (${ws.url})`);
    console.log(`========================================`);

    const updatedIdentifiers = originalIdentifiers.replace(
      /export const APPLICATION_UNIVERSAL_IDENTIFIER = '[^']+';/,
      `export const APPLICATION_UNIVERSAL_IDENTIFIER = '${ws.applicationUniversalIdentifier}';`
    );
    fs.writeFileSync(IDENTIFIERS_FILE, updatedIdentifiers, 'utf8');

    if (!skipPublish) {
      run(`npx twenty app:publish --private --remote ${ws.remote}`);
    }
    run(`npx twenty apply -f -r ${ws.remote}`);
  }
} finally {
  // Always restore original universal-identifiers.ts
  fs.writeFileSync(IDENTIFIERS_FILE, originalIdentifiers, 'utf8');
}
