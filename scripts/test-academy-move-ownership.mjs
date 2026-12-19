import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [source,puzzleSource]=await Promise.all([
  readFile(new URL('../academy-standalone/island-chronicles.js',import.meta.url),'utf8'),
  readFile(new URL('../academy-standalone/academy.js',import.meta.url),'utf8')
]);
const human=source.slice(source.indexOf('function humanSquare('),source.indexOf('function showMentorPopup('));
assert.ok(human.includes('onHumanMoveDialogue(move)'), 'only the human move handler should trigger mentor feedback');
assert.ok(human.includes('beginMoveAnalysis(beforeFen,move,event)'), 'only the human move handler should start player-move evaluation');

const engine=source.slice(source.indexOf("if(engineSearchMode==='coach-after'"),source.indexOf('function engineTurn()'));
assert.ok(engine.includes("const move=game.move({from:u.slice(0,2)"), 'engine reply must still be applied to the board');
assert.ok(engine.includes('ارزیابی و واکنش مربی فقط به حرکت‌های تو مربوط است'), 'opponent reply must be identified as opponent-owned');
assert.ok(!engine.includes('storyCoachReact('), 'engine replies must never trigger player mentor emotion/reward reactions');
assert.ok(!engine.includes('beginMoveAnalysis('), 'engine replies must never enter player move scoring');


const puzzleTap=puzzleSource.slice(puzzleSource.indexOf('function tap('),puzzleSource.indexOf('function feedback('));
assert.ok(puzzleTap.includes("recordAttemptEvent('correct_move'"), "only the player’s correct puzzle move should be recorded as a solved move");
const puzzleReply=puzzleTap.slice(puzzleTap.indexOf('const reply='));
assert.ok(puzzleReply.includes('applyUci(reply)'), 'the opponent solution reply is still applied to the board');
assert.ok(!puzzleReply.includes("recordAttemptEvent('correct_move'"), 'opponent puzzle replies must never be recorded as player success');

console.log('PASS academy move ownership: human moves alone trigger player scoring and mentor reactions; engine moves do not.');
