// Shows the current state at the start of a Claude Code session, so that no session starts blind.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url'; import { SPEC_SHA256 } from './spec-lock.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
try {
  const now = read('docs/STATUS.md').match(/<!-- NOW:START[^>]*-->([\s\S]*?)<!-- NOW:END -->/)?.[1].trim() ?? 'STATUS.md has no NOW part. Repair it first.';
  const open = read('docs/DECISIONS.md').split('\n').filter(l => /\| Proposed \|$/.test(l)).map(l => '- ' + l.split('|').slice(1, 4).map(x => x.trim()).join(' | '));
  const diff = read('docs/DECISIONS.md').split('\n').filter(l => /changes the spec/.test(l) && /^\| D-/.test(l)).map(l => '- ' + l.split('|')[1].trim() + ': ' + l.split('|')[3].trim().slice(0, 160) + ' ...');
  const same = crypto.createHash('sha256').update(read('docs/SPEC.md')).digest('hex') === SPEC_SHA256;
  console.log(`SchoolOS, state from docs/STATUS.md\n${now}\n\nDecisions that wait for the owner:\n${open.join('\n') || '- none'}\n\nOwner decisions that change the spec (read them in full):\n${diff.join('\n') || '- none'}\n\nSpec lock: ${same ? 'docs/SPEC.md is unchanged.' : 'WARNING: docs/SPEC.md was changed without a new fingerprint. Tell the owner before any other work.'}`);
} catch (e) { console.log('SchoolOS state could not be read: ' + e.message + '. Read docs/STATUS.md by hand.'); }
