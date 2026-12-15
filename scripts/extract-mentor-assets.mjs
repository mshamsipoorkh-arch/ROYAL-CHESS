import { createHash } from 'node:crypto';
import { inflateRawSync } from 'node:zlib';
import { readFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';

const root = process.cwd();
const archivePath = resolve(root, 'academy-standalone/assets/ROYAL_CHESS_Academy_Mentor_Assets_v1.zip');
const destination = resolve(root, 'academy-standalone/assets/mentors/approved-pack');
const manifestPath = resolve(root, 'academy-standalone/assets/mentors/approved-pack-manifest.json');
const archive = await readFile(archivePath);

function findEndOfCentralDirectory(buffer) {
  const lower = Math.max(0, buffer.length - 65557);
  for (let i = buffer.length - 22; i >= lower; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) return i;
  }
  throw new Error('Mentor ZIP is missing its central directory.');
}

const end = findEndOfCentralDirectory(archive);
const entryCount = archive.readUInt16LE(end + 10);
let cursor = archive.readUInt32LE(end + 16);
const extracted = [];
await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });

for (let index = 0; index < entryCount; index++) {
  if (archive.readUInt32LE(cursor) !== 0x02014b50) throw new Error('Invalid mentor ZIP central-directory entry.');
  const method = archive.readUInt16LE(cursor + 10);
  const compressedSize = archive.readUInt32LE(cursor + 20);
  const uncompressedSize = archive.readUInt32LE(cursor + 24);
  const nameLength = archive.readUInt16LE(cursor + 28);
  const extraLength = archive.readUInt16LE(cursor + 30);
  const commentLength = archive.readUInt16LE(cursor + 32);
  const localHeaderOffset = archive.readUInt32LE(cursor + 42);
  const archiveName = archive.toString('utf8', cursor + 46, cursor + 46 + nameLength).split(String.fromCharCode(92)).join('/');
  cursor += 46 + nameLength + extraLength + commentLength;

  if (!archiveName || archiveName.endsWith('/') || archiveName.startsWith('/') || archiveName.split('/').includes('..') || archiveName.startsWith('__MACOSX/')) continue;
  const extension = archiveName.slice(archiveName.lastIndexOf('.')).toLowerCase();
  if (!['.png', '.jpg', '.jpeg', '.webp', '.avif', '.svg'].includes(extension)) continue;

  if (archive.readUInt32LE(localHeaderOffset) !== 0x04034b50) throw new Error('Invalid local ZIP header for ' + archiveName);
  const localNameLength = archive.readUInt16LE(localHeaderOffset + 26);
  const localExtraLength = archive.readUInt16LE(localHeaderOffset + 28);
  const dataOffset = localHeaderOffset + 30 + localNameLength + localExtraLength;
  const compressed = archive.subarray(dataOffset, dataOffset + compressedSize);
  let contents;
  if (method === 0) contents = Buffer.from(compressed);
  else if (method === 8) contents = inflateRawSync(compressed);
  else throw new Error('Unsupported ZIP compression method ' + method + ' for ' + archiveName);
  if (contents.length !== uncompressedSize) throw new Error('Size mismatch while extracting ' + archiveName);

  const target = resolve(destination, ...archiveName.split('/'));
  if (!target.startsWith(destination + sep)) throw new Error('Unsafe mentor asset path rejected: ' + archiveName);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, contents);
  extracted.push({
    archive_path: archiveName,
    path: target.slice(root.length + 1).split(sep).join('/'),
    bytes: contents.length,
    sha256: createHash('sha256').update(contents).digest('hex')
  });
}

const required = [
  'arman/portrait.png','arman/expressions/doubt_sadness.png','arman/expressions/friendly_smile.png',
  'arman/expressions/surprise.png','arman/expressions/deep_focus.png','arman/expressions/concern.png','arman/expressions/victory_joy.png',
  'radman/portrait.png','radman/expressions/thoughtful.png','radman/expressions/calm_smile.png',
  'radman/expressions/empathy.png','radman/expressions/serious_warning.png','radman/expressions/student_pride.png','radman/expressions/encouragement.png',
  'azar/portrait.png','azar/expressions/disappointment.png','azar/expressions/champion_joy.png',
  'azar/expressions/focus_determination.png','azar/expressions/playful_challenge.png','azar/expressions/controlled_anger.png','azar/expressions/confidence.png'
];
const found = new Set(extracted.map(item => item.archive_path));
const missing = required.filter(name => !found.has(name));
if (missing.length) throw new Error('Mentor pack is incomplete; missing: ' + missing.join(', '));

const manifest = {
  schema_version: 1,
  source_archive: 'academy-standalone/assets/ROYAL_CHESS_Academy_Mentor_Assets_v1.zip',
  portrait_count: 3,
  expression_count: 18,
  asset_count: extracted.length,
  assets: extracted.sort((a, b) => a.archive_path.localeCompare(b.archive_path))
};
await mkdir(dirname(manifestPath), { recursive: true });
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + String.fromCharCode(10), 'utf8');
console.log('Extracted and verified ' + required.length + ' mentor portraits/expressions (' + extracted.length + ' image assets total).');
