import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
// Resolve server root and repo root regardless of process.cwd()
const serverRoot = path.resolve(currentDir, '../..');
const repoRoot = path.resolve(serverRoot, '..');

const envCandidates = [
  path.join(serverRoot, '.env.local'),
  path.join(serverRoot, '.env'),
  path.join(repoRoot, '.env.local'),
  path.join(repoRoot, '.env'),
];

for (const envPath of envCandidates) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, override: false });
  }
}
