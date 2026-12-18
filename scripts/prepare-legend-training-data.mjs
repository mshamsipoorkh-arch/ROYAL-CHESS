import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Chess } = require('chess.js');
const root = process.cwd();
const manifest = JSON.parse(await readFile(join(root, 'training/legend-training-profiles.json'), 'utf8'));

function arg(name, fallback) {
  const index = process.argv.indexOf('--' + name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}
const profileId = arg('profile', 'fischer');
const profile = manifest.profiles.find(item => item.id === profileId);
if (!profile) throw new Error('Unknown grandmaster profile: ' + profileId);
const inputPath = resolve(arg('input', 'training/data/incoming/' + profileId));
const outputPath = resolve(arg('output', 'training/data/processed/' + profileId + '.jsonl'));
const aliases = new Set(profile.aliases.map(normalizeName));
const nameParts=normalizeName(profile.display_name).split(' ');
const firstName=nameParts[0]||'',lastName=nameParts.at(-1)||'';
function matchesPlayer(value){
  const normalized=normalizeName(value);
  if(aliases.has(normalized)||[...aliases].some(alias=>normalized.startsWith(alias+' ')))return true;
  const tokens=normalized.split(' ');
  return !!lastName&&tokens.includes(lastName)&&!!firstName&&tokens.some(token=>token===firstName||token===firstName[0]);
}

function normalizeName(value) {
  return String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}
function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}
function splitGames(pgn) {
  const starts = [...pgn.matchAll(/^\[Event\s+/gm)].map(match => match.index);
  if (!starts.length) return pgn.trim() ? [pgn.trim()] : [];
  return starts.map((start, index) => pgn.slice(start, starts[index + 1] ?? pgn.length).trim()).filter(Boolean);
}
function header(pgn, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return (pgn.match(new RegExp('^\\[' + escaped + '\\s+"([^"]*)"', 'm')) || [])[1] || '';
}
function toUci(move) {
  return move.from + move.to + (move.promotion || '');
}
async function collectFiles(path) {
  const entries = await readdir(path, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(path, entry.name);
    if (entry.isDirectory()) files.push(...await collectFiles(full));
    else if (extname(entry.name).toLowerCase() === '.pgn') files.push(full);
  }
  return files.sort();
}

let files;
try {
  files = await collectFiles(inputPath);
} catch (error) {
  if (error.code === 'ENOENT') {
    throw new Error('No PGN input directory found: ' + inputPath + '. Add licensed PGN files before running ingestion.');
  }
  throw error;
}
if (!files.length) throw new Error('No .pgn files found under ' + inputPath);
const rows = [];
const rejected = [];
const seenGames = new Set();
let matchedGames = 0;
let duplicateGames = 0;

for (const file of files) {
  const raw = await readFile(file, 'utf8');
  const sourceHash = sha256(raw);
  for (const [gameIndex, pgn] of splitGames(raw).entries()) {
    const gameHash = sha256(pgn.replace(/\s+/g, ' ').trim());
    if (seenGames.has(gameHash)) { duplicateGames++; continue; }
    seenGames.add(gameHash);
    const white = header(pgn, 'White');
    const black = header(pgn, 'Black');
    const targetColor = matchesPlayer(white) ? 'w' : matchesPlayer(black) ? 'b' : null;
    if (!targetColor) continue;

    const parsed = new Chess();
    let loaded = false;
    try { loaded = parsed.load_pgn(pgn, { sloppy: true }); } catch {}
    if (!loaded) {
      rejected.push({ file: basename(file), game: gameIndex + 1, reason: 'PGN parser rejected game' });
      continue;
    }
    const moves = parsed.history({ verbose: true });
    if (!moves.length) {
      rejected.push({ file: basename(file), game: gameIndex + 1, reason: 'No moves found' });
      continue;
    }
    const replay = new Chess();
    const meta = {
      profile: profileId,
      source_file: basename(file),
      source_sha256: sourceHash,
      game_sha256: gameHash,
      event: header(pgn, 'Event'),
      site: header(pgn, 'Site'),
      date: header(pgn, 'Date'),
      round: header(pgn, 'Round'),
      white,
      black,
      result: header(pgn, 'Result') || '*',
      eco: header(pgn, 'ECO'),
      opening: header(pgn, 'Opening')
    };
    let gameRows = 0;
    for (let ply = 0; ply < moves.length; ply++) {
      const move = moves[ply];
      const fen = replay.fen();
      if (move.color === targetColor) {
        rows.push(JSON.stringify({
          schema_version: 1,
          ...meta,
          ply: ply + 1,
          side_to_move: targetColor,
          fen,
          uci: toUci(move),
          san: move.san
        }));
        gameRows++;
      }
      const applied = replay.move({ from: move.from, to: move.to, promotion: move.promotion });
      if (!applied) throw new Error('Replay mismatch in ' + basename(file) + ' game ' + (gameIndex + 1) + ' ply ' + (ply + 1));
    }
    if (gameRows) matchedGames++;
  }
}
if (!rows.length) {
  throw new Error('No target-player positions extracted for ' + profile.display_name + '. Check PGN player names and source files.');
}
await mkdir(resolve(outputPath, '..'), { recursive: true });
await writeFile(outputPath, rows.join('\n') + '\n', 'utf8');
const report = {
  schema_version: 1,
  profile: profileId,
  display_name: profile.display_name,
  output: outputPath,
  positions: rows.length,
  matched_games: matchedGames,
  duplicate_games_skipped: duplicateGames,
  rejected_games: rejected,
  source_files: await Promise.all(files.map(async file => ({ file: basename(file), sha256: sha256(await readFile(file)) })))
};
const reportPath = outputPath.replace(/\.jsonl$/i, '.manifest.json');
await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ positions: rows.length, matched_games: matchedGames, duplicate_games_skipped: duplicateGames, rejected_games: rejected.length, output: outputPath, report: reportPath }, null, 2));
