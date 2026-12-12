#!/usr/bin/env node

/**
 * Compare protected upstream paths with SHA-256 hashes captured from the
 * original repository archive supplied for the HEILOS.TECH customization.
 * This script reads files only; it never changes the repository or database.
 */

import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, '..');
const manifestPath = path.join(
  scriptDirectory,
  'protected-files.sha256.json'
);

const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const expectedHashes = manifest.fileHashes;
const expectedPaths = new Set(Object.keys(expectedHashes));
const discoveredPaths = new Set();
const missingPaths = [];
const changedPaths = [];
const unexpectedPaths = [];
let environmentTemplateMismatch = false;

async function collectFiles(relativeDirectory) {
  const absoluteDirectory = path.join(repositoryRoot, relativeDirectory);
  const entries = await readdir(absoluteDirectory, { withFileTypes: true });

  for (const entry of entries) {
    const relativePath = path.posix.join(relativeDirectory, entry.name);
    const absolutePath = path.join(repositoryRoot, relativePath);

    if (entry.isDirectory()) {
      await collectFiles(relativePath);
    } else if (entry.isFile()) {
      discoveredPaths.add(relativePath);
    }
  }
}

for (const directory of manifest.protectedDirectories) {
  try {
    await collectFiles(directory);
  } catch (error) {
    missingPaths.push(
      `${directory}/ (protected directory unavailable: ${error.message})`
    );
  }
}

for (const file of manifest.protectedFiles) {
  discoveredPaths.add(file);
}

for (const relativePath of expectedPaths) {
  const absolutePath = path.join(repositoryRoot, relativePath);

  try {
    const contents = await readFile(absolutePath);
    const actualHash = createHash('sha256').update(contents).digest('hex');

    if (actualHash !== expectedHashes[relativePath]) {
      changedPaths.push(relativePath);
    }
  } catch {
    missingPaths.push(relativePath);
  }
}

for (const relativePath of discoveredPaths) {
  if (!expectedPaths.has(relativePath)) {
    unexpectedPaths.push(relativePath);
  }
}

try {
  const [canonicalTemplate, exampleTemplate] = await Promise.all([
    readFile(path.join(repositoryRoot, 'sample.env')),
    readFile(path.join(repositoryRoot, '.env.example'))
  ]);
  environmentTemplateMismatch = !canonicalTemplate.equals(exampleTemplate);
} catch {
  missingPaths.push('.env.example (environment template mirror unavailable)');
}

const formatList = (label, values) => {
  if (values.length === 0) return;
  process.stderr.write(`\n${label} (${values.length}):\n`);
  for (const value of values.slice(0, 100)) {
    process.stderr.write(`  - ${value}\n`);
  }
  if (values.length > 100) {
    process.stderr.write(`  ... and ${values.length - 100} more\n`);
  }
};

if (
  missingPaths.length ||
  changedPaths.length ||
  unexpectedPaths.length ||
  environmentTemplateMismatch
) {
  process.stderr.write('Protected upstream source verification: FAIL\n');
  formatList('Missing paths', [...new Set(missingPaths)]);
  formatList('Changed paths', changedPaths);
  formatList('Unexpected files in protected directories', unexpectedPaths);
  if (environmentTemplateMismatch) {
    process.stderr.write('Environment template check: FAIL (.env.example differs from sample.env)\n');
  }
  process.exitCode = 1;
} else {
  process.stdout.write(
    `Protected upstream source verification: PASS ` +
      `(${expectedPaths.size} files ` +
      'match the supplied original archive; .env.example mirrors sample.env)\n'
  );
}
