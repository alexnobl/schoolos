// Guards the plan: spec lock, complete tracking, no dead links. Exit code 1 on any problem.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url'; import { SPEC_SHA256 } from './spec-lock.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); process.chdir(root);
const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n'), bad = [], check = (ok, msg) => { if (!ok) bad.push(msg); };
const spec = read('docs/SPEC.md'), status = read('docs/STATUS.md'), erd = read('docs/ERD.md'), plan = read('docs/MILESTONE_1.md');
const section = n => spec.split(/^## /m).find(s => s.startsWith(n + '. ')) || '';
check(crypto.createHash('sha256').update(spec).digest('hex') === SPEC_SHA256, 'docs/SPEC.md does not match its fingerprint');
const rows = status.split('\n').filter(l => /^\| [RGCW]-/.test(l)).map(l => l.split('|').map(x => x.trim())), ids = rows.map(r => r[1]);
check(new Set(ids).size === ids.length, 'STATUS.md has an ID twice');
for (const r of rows) { check(['Pending', 'Partial', 'Done'].includes(r[4]), `${r[1]}: unknown state "${r[4]}"`); check(r[4] === 'Pending' || r[5], `${r[1]}: ${r[4]} needs a pull request or note`); }
const count = p => ids.filter(i => i.startsWith(p)).length, specRows = n => section(n).split('\n').filter(l => l.startsWith('| ')).length - 1;
check(count('C-') === specRows(17), `STATUS.md has ${count('C-')} difficult cases, the spec has ${specRows(17)}`);
check(count('W-') === (section(20).match(/^\d+\. \*\*/gm) || []).length, 'the acceptance workflows are not complete');
check(count('G-') === (spec.match(/^\*\*Golden test/gm) || []).length, 'the golden tests are not complete');
const refs = new Set(rows.flatMap(r => r[1].startsWith('R-') ? r[3].split(',').map(x => x.trim()) : []));
for (const h of ['5.1', '5.2', '5.3', '6', '7', '8.1', '8.2', '8.3', '8.4', '8.5', '8.6', '8.7', '8.8', '9.1', '9.2', '9.3', '9.4', '9.5', '10.1', '10.2', '10.3', '10.4', '10.5', '10.6', '11', '12', '13', '14', '15', '16', '18.2', '18.3']) check(refs.has(h), `no requirement points to SPEC ${h}`);
const tables = section(15).split('**Main tables**')[1].split('**Targets')[0].match(/\b[a-z]+(?:_[a-z]+)*\b/g).filter(w => !['and'].includes(w));
for (const t of new Set(tables)) check(erd.includes('`' + t + '`') || new RegExp(`\\b${t}\\b`).test(erd), `table ${t} is missing in ERD.md`);
for (const id of ids.filter(i => i.startsWith('R-1.'))) check(plan.includes(id), `${id} is in no slice of MILESTONE_1.md`);
check(read('CLAUDE.md').split('\n').length < 150, 'CLAUDE.md has 150 lines or more');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : path.join(d, e.name));
const files = [...walk('docs').filter(f => f.endsWith('.md') && !f.endsWith('SPEC.md')), 'README.md', 'CLAUDE.md', 'AGENTS.md'];
for (const f of files) for (const [, l] of read(f).matchAll(/\]\((?!https?:|#)([^)#\s]+)[^)]*\)/g)) check(fs.existsSync(path.resolve(path.dirname(f), l)), `${f}: dead link ${l}`);
for (const f of fs.readdirSync('docs/adr').filter(f => /^\d/.test(f))) check(read('docs/adr/README.md').includes(f), `ADR ${f} is not in the index`);
console.log(bad.length ? 'PROBLEMS\n- ' + bad.join('\n- ') : `OK: spec locked, ${ids.length} tracked items, ${new Set(tables).size} spec tables in the database map, ${files.length} documents without dead links`);
process.exit(bad.length ? 1 : 0);
