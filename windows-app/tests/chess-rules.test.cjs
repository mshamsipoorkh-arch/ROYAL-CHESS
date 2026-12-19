'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {Chess}=require('chess.js');
test('initial position has 20 legal moves',()=>{assert.equal(new Chess().moves().length,20);});
test('illegal move is rejected without changing position',()=>{const c=new Chess();assert.throws(()=>c.move({from:'e2',to:'e5'}));assert.equal(c.fen(),new Chess().fen());});
test('castling, en-passant and promotion are supported',()=>{const c=new Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');assert.ok(c.moves().includes('O-O'));const e=new Chess('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');assert.ok(e.moves({square:'e5',verbose:true}).some(m=>m.to==='d6'&&m.flags.includes('e')));const p=new Chess('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');assert.ok(p.moves({square:'a7'}).some(m=>m.includes('=Q')));});
test('checkmate and stalemate are distinguished',()=>{assert.equal(new Chess('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1').isCheckmate(),true);assert.equal(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1').isStalemate(),true);});
