import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source=await readFile(new URL('../academy-standalone/island-chronicles.js',import.meta.url),'utf8');
const human=source.slice(source.indexOf('function humanSquare('),source.indexOf('function showMentorPopup('));
assert.ok(human.includes('onHumanMoveDialogue(move)'), 'only the human move handler should trigger mentor feedback');
assert.ok(human.includes('beginMoveAnalysis(beforeFen,move,event)'), 'only the human move handler should start player-move evaluation');

const engine=source.slice(source.indexOf("if(engineSearchMode==='coach-after'"),source.indexOf('function engineTurn()'));
assert.ok(engine.includes("const move=game.move({from:u.slice(0,2)"), 'engine reply must still be applied to the board');
assert.ok(engine.includes('ارزیابی و واکنش مربی فقط به حرکت‌های تو مربوط است'), 'opponent reply must be identified as opponent-owned');
assert.ok(!engine.includes('storyCoachReact('), 'engine replies must never trigger player mentor emotion/reward reactions');
assert.ok(!engine.includes('beginMoveAnalysis('), 'engine replies must never enter player move scoring');

console.log('PASS academy move ownership: human moves alone trigger player scoring and mentor reactions; engine moves do not.');
