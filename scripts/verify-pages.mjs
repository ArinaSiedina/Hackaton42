import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'frontend/dist');
const publicDirectory = resolve(root, 'frontend/public');
const base = process.env.VITE_BASE_PATH || '/Hackaton42/';

assert.match(base, /^\/(?:[^?#\\]+\/)?$/, 'VITE_BASE_PATH must be an absolute URL path ending in /.');
assert.ok(!base.split('/').includes('..'), 'VITE_BASE_PATH must not contain parent segments.');
assert.ok(existsSync(resolve(dist, 'index.html')), 'Build frontend/dist before running this check.');

function filesIn(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = resolve(directory, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Unexpected symlink in deployment input: ${relative(root, path)}`);
    return entry.isDirectory() ? filesIn(path) : [path];
  });
}

const checkedAssets = new Set();
function checkReference(reference, fromFile) {
  if (!reference || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(reference)) return;
  const cleanPath = decodeURIComponent(reference.split(/[?#]/, 1)[0]);
  let destination;
  if (cleanPath.startsWith('/')) {
    assert.ok(cleanPath.startsWith(base), `Wrong project base in ${relative(dist, fromFile)}: ${reference}`);
    destination = resolve(dist, cleanPath.slice(base.length));
  } else {
    destination = resolve(dirname(fromFile), cleanPath);
  }
  const localPath = relative(dist, destination);
  assert.ok(localPath !== '..' && !localPath.startsWith(`..${sep}`) && !isAbsolute(localPath), `Asset escapes dist: ${reference}`);
  assert.ok(existsSync(destination) && statSync(destination).isFile(), `Missing asset referenced by ${relative(dist, fromFile)}: ${reference}`);
  checkedAssets.add(localPath);
}

const htmlPath = resolve(dist, 'index.html');
const html = readFileSync(htmlPath, 'utf8');
const htmlReferences = [...html.matchAll(/\b(?:src|href)=["']([^"']+)["']/g)].map(match => match[1]);
assert.ok(htmlReferences.some(reference => /\.js(?:[?#]|$)/.test(reference)), 'index.html has no JavaScript entry point.');
for (const reference of htmlReferences) checkReference(reference, htmlPath);

const builtFiles = filesIn(dist);
for (const file of builtFiles.filter(path => extname(path) === '.css')) {
  const css = readFileSync(file, 'utf8');
  for (const match of css.matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/g)) {
    checkReference(match[1], file);
  }
}

// Vite copies public assets unchanged. Check every source asset, including art,
// even when a component assembles its URL dynamically at runtime.
const publicFiles = filesIn(publicDirectory);
assert.ok(publicFiles.some(file => relative(publicDirectory, file).startsWith(`art${sep}`)), 'The deployment is missing the illustrated artwork directory.');
for (const file of publicFiles) {
  const relativePath = relative(publicDirectory, file);
  const builtPath = resolve(dist, relativePath);
  assert.ok(existsSync(builtPath), `Public asset missing from build: ${relativePath}`);
  assert.equal(statSync(builtPath).size, statSync(file).size, `Public asset changed or truncated: ${relativePath}`);
  checkedAssets.add(relativePath);
}

if (base !== '/') {
  for (const file of builtFiles.filter(path => ['.js', '.css'].includes(extname(path)))) {
    const contents = readFileSync(file, 'utf8');
    assert.ok(!/["'`]\/(?:art|assets)\//.test(contents), `Unprefixed root asset URL in ${relative(dist, file)}. Use import.meta.env.BASE_URL.`);
  }
}

console.log(`GitHub Pages check passed: ${base}, ${checkedAssets.size} referenced/public assets, ${builtFiles.length} output files.`);
