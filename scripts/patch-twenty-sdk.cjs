/**
 * Windows Path Normalization Patch for twenty-sdk CLI (Issue #26111)
 * Normalizes backslashes to forward slashes in path.relative outputs before sending to Twenty server.
 */
const fs = require('fs');
const path = require('path');

// 1. Patch cli.cjs
const cliPath = path.resolve(__dirname, '../node_modules/twenty-sdk/dist/cli.cjs');
if (fs.existsSync(cliPath)) {
  let content = fs.readFileSync(cliPath, 'utf8');
  if (!content.includes('WINDOWS COMPATIBILITY PATCH')) {
    const injection = `
// [WINDOWS COMPATIBILITY PATCH for Issue #26111]
(() => {
  const p = require('path');
  const np = require('node:path');
  const orig = p.relative;
  const normalizeRelative = function(...args) {
    return orig.apply(this, args).replaceAll('\\\\', '/');
  };
  p.relative = normalizeRelative;
  np.relative = normalizeRelative;
  if (p.posix) p.posix.relative = normalizeRelative;
  if (p.win32) p.win32.relative = normalizeRelative;
  if (np.posix) np.posix.relative = normalizeRelative;
  if (np.win32) np.win32.relative = normalizeRelative;
})();
`;
    if (content.startsWith('#!/usr/bin/env node')) {
      content = '#!/usr/bin/env node\n' + injection + content.slice('#!/usr/bin/env node'.length);
    } else {
      content = injection + content;
    }
    fs.writeFileSync(cliPath, content, 'utf8');
    console.log('[patch-twenty-sdk] Successfully patched twenty-sdk CLI for Windows.');
  }
}

// 2. Patch compile-application-BFhqkVqO.js
const bfFile = path.resolve(__dirname, '../node_modules/twenty-sdk/dist/compile-application-BFhqkVqO.js');
if (fs.existsSync(bfFile)) {
  let c = fs.readFileSync(bfFile, 'utf8');
  let changed = false;
  if (c.includes('let l=(0,r.relative)(a,n);')) {
    c = c.replace('let l=(0,r.relative)(a,n);', "let l=(0,r.relative)(a,n).replaceAll('\\\\','/');");
    changed = true;
  }
  if (c.includes('d=r.default.relative(n,l)')) {
    c = c.replace('d=r.default.relative(n,l)', "d=r.default.relative(n,l).replaceAll('\\\\','/')");
    changed = true;
  }
  if (c.includes('p=r.default.relative(n,f)')) {
    c = c.replace('p=r.default.relative(n,f)', "p=r.default.relative(n,f).replaceAll('\\\\','/')");
    changed = true;
  }
  if (changed) {
    fs.writeFileSync(bfFile, c, 'utf8');
    console.log('[patch-twenty-sdk] Successfully patched compile-application-BFhqkVqO.js for Windows checksum calculation.');
  }
}

// 3. Patch compile-application-B2LfsDBX.mjs
const b2File = path.resolve(__dirname, '../node_modules/twenty-sdk/dist/compile-application-B2LfsDBX.mjs');
if (fs.existsSync(b2File)) {
  let c = fs.readFileSync(b2File, 'utf8');
  let changed = false;
  if (c.includes('let o = mt(n, e);')) {
    c = c.replace('let o = mt(n, e);', "let o = mt(n, e).replaceAll('\\\\', '/');");
    changed = true;
  }
  if (changed) {
    fs.writeFileSync(b2File, c, 'utf8');
    console.log('[patch-twenty-sdk] Successfully patched compile-application-B2LfsDBX.mjs for Windows checksum calculation.');
  }
}

// 4. Vitest runner safety patch
const runnerArtifactPath = path.resolve(__dirname, '../node_modules/@vitest/runner/dist/chunk-artifact.js');
if (fs.existsSync(runnerArtifactPath)) {
  let runnerContent = fs.readFileSync(runnerArtifactPath, 'utf8');
  if (runnerContent.includes('validateTags(runner.config, suiteTags);')) {
    runnerContent = runnerContent.replace('validateTags(runner.config, suiteTags);', 'if (runner?.config) validateTags(runner.config, suiteTags);');
    fs.writeFileSync(runnerArtifactPath, runnerContent, 'utf8');
    console.log('[patch-twenty-sdk] Successfully patched @vitest/runner chunk-artifact.');
  }
}
