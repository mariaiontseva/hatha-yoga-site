/* Lock a page for a static site.

   The site is a public GitHub repository served by GitHub Pages, so there is
   no server to check a password against, and a password asked for in script
   would be no lock at all: the page it guards would be sitting in the repo
   for anyone to read. So the page itself is encrypted, and the password is
   the key. Without it the file on the server is noise.

   AES-256-GCM, key from PBKDF2-SHA256 over 310000 rounds, both of them the
   browser's own, so the page in the browser undoes exactly this.

   node build/encrypt_page.mjs <in.html> <out.enc>   password on stdin  */

import { webcrypto as c } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const [, , inFile, outFile] = process.argv;
if (!inFile || !outFile) { console.error('usage: encrypt_page.mjs in.html out.enc'); process.exit(1); }

const pass = readFileSync(0, 'utf8').replace(/\r?\n$/, '');
if (!pass) { console.error('no password on stdin'); process.exit(1); }

const ROUNDS = 310000;
const salt = c.getRandomValues(new Uint8Array(16));
const iv = c.getRandomValues(new Uint8Array(12));

const base = await c.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
const key = await c.subtle.deriveKey(
  { name: 'PBKDF2', salt, iterations: ROUNDS, hash: 'SHA-256' },
  base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);

const plain = readFileSync(inFile);
const cipher = new Uint8Array(await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));

const b64 = b => Buffer.from(b).toString('base64');
writeFileSync(outFile, JSON.stringify({
  v: 1, kdf: 'PBKDF2-SHA256', rounds: ROUNDS, cipher: 'AES-GCM',
  salt: b64(salt), iv: b64(iv), data: b64(cipher)
}));
console.log(`${inFile} -> ${outFile}  ${(cipher.length / 1048576).toFixed(2)} MB`);
