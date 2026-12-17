import { createInterface } from 'node:readline/promises';
import { passwordHash } from './utils/password.js';

if (!process.stdin.isTTY) throw Error('Run interactively in a terminal.');
const input = createInterface({ input: process.stdin, terminal: true });
try {
  process.stdout.write('New admin password (hidden): ');
  const first = await input.question('');
  process.stdout.write('\nRepeat password (hidden): ');
  const second = await input.question('');
  if (first !== second || first.length < 15 || first.length > 256) {
    throw Error('Enter matching passwords of 15 to 256 characters.');
  }
  console.log('\n' + await passwordHash(first));
} finally {
  input.close();
}
