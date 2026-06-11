// ============================================================================
//  encrypt.mjs — encrypt content.html into index.html behind the access code.
//
//  Usage:
//      node encrypt.mjs "your-access-code"
//
//  It reads content.html, encrypts it with AES-GCM-256 (key derived from the
//  access code via PBKDF2-SHA256, 250k iterations), and writes the base64
//  ciphertext into the CIPHERTEXT constant in index.html. Re-run any time you
//  edit content.html or change the code. The code itself is never stored.
// ============================================================================

import { readFile, writeFile } from 'node:fs/promises';
import { webcrypto as crypto } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const ITERATIONS = 250000;

const password = process.argv[2];
if (!password) {
  console.error('Usage: node encrypt.mjs "your-access-code"');
  process.exit(1);
}

function bytesToB64(bytes) {
  return Buffer.from(bytes).toString('base64');
}

async function encrypt(plaintext, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      new TextEncoder().encode(plaintext)
    )
  );

  // packed = salt(16) || iv(12) || ciphertext   — matches decrypt() in index.html
  const packed = new Uint8Array(salt.length + iv.length + ciphertext.length);
  packed.set(salt, 0);
  packed.set(iv, salt.length);
  packed.set(ciphertext, salt.length + iv.length);
  return bytesToB64(packed);
}

const contentPath = join(HERE, 'content.html');
const indexPath = join(HERE, 'index.html');

const content = await readFile(contentPath, 'utf8');
const b64 = await encrypt(content, password);

let index = await readFile(indexPath, 'utf8');
const re = /const CIPHERTEXT = "[^"]*";/;
if (!re.test(index)) {
  console.error('Could not find the CIPHERTEXT constant in index.html.');
  process.exit(1);
}
index = index.replace(re, `const CIPHERTEXT = "${b64}";`);
await writeFile(indexPath, index);

console.log(`✓ Encrypted ${content.length} chars of content into index.html`);
console.log(`  Access code: ${password}`);
console.log(`  Ciphertext:  ${b64.length} base64 chars`);
