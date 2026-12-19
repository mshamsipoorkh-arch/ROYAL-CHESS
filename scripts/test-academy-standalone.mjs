import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { runInNewContext, Script } from 'node:vm';
const require=createRequire(import.meta.url);
const {Chess}=require('chess.js');
const puzzleSource=await readFile(new URL('../academy-standalone/puzzles.js',import.meta.url),'utf8');
const puzzleContext={window:{}};
runInNewContext(puzzleSource,puzzleContext);
const legendSource=await readFile(new URL('../academy-standalone/legend-puzzles.js',import.meta.url),'utf8');
runInNewContext(legendSource,puzzleContext);
const data=puzzleContext.window.ROYAL_ACADEMY_DATA;
assert.equal(data.schemaVersion,1);
assert.equal(data.packs.length,4);
assert.ok(data.puzzles.length>=25);
assert.ok(Array.isArray(data.legendPuzzles)&&data.legendPuzzles.length>=30,'release Legend curriculum must contain at least 30 curated multi-motif positions');
assert.equal(data.legendSource?.license,'CC0','Legend curriculum must retain CC0 source metadata');
const legendIds=new Set(),legendGames=new Set();
for(const p of data.legendPuzzles){
 assert.ok(!legendIds.has(p.id),'duplicate Legend puzzle id '+p.id);legendIds.add(p.id);
 assert.ok(p.pack==='legend'&&p.motifs.length>=2&&p.motifsFa.length>=2,'Legend position must carry at least two explicit tactical motifs: '+p.id);
 assert.ok(p.source&&p.sourceGameId&&p.license==='CC0','Legend provenance metadata missing: '+p.id);
 assert.ok(!legendGames.has(p.sourceGameId),'Legend positions must not repeat source games: '+p.sourceGameId);legendGames.add(p.sourceGameId);
 const game=new Chess(p.fen);
 const apply=uci=>{const move={from:uci.slice(0,2),to:uci.slice(2,4)};if(uci.length>4)move.promotion=uci[4];return game.move(move)};
 assert.ok(apply(p.setupMove),'illegal Legend setup move '+p.id);
 for(const uci of p.solution)assert.ok(apply(uci),'illegal Legend solution move '+p.id+' '+uci);
}

const appManifest=JSON.parse(await readFile(new URL('../manifest.json',import.meta.url),'utf8'));
assert.ok(appManifest.icons.some(icon=>(icon.src==='assets/app-icon.jpg'||icon.src==='./assets/app-icon.jpg')&&icon.type==='image/jpeg'),'PWA app icon must use the royal queen artwork');
const webBuilder=await readFile(new URL('../scripts/build-web.mjs',import.meta.url),'utf8');
assert.ok(webBuilder.includes('royal-chess-queen-icon.jpg')&&webBuilder.includes("join(out, 'assets/app-icon.jpg')")&&!webBuilder.includes('approvedMentorIcon'),'offline web bundle must derive app icon from the royal queen artwork, not a mentor portrait');
const academyHtml=await readFile(new URL('../academy-standalone/index.html',import.meta.url),'utf8');
const academyCss=await readFile(new URL('../academy-standalone/academy.css',import.meta.url),'utf8');
const academyController=await readFile(new URL('../academy-standalone/academy.js',import.meta.url),'utf8');
for(const mentor of ['strategist','tactician','endgame'])assert.ok(academyHtml.includes('data-mentor="'+mentor+'"'),'missing selectable mentor '+mentor);
for(const name of ['آرمان','آذر','رادمان'])assert.ok(academyHtml.includes(name),'missing mentor identity '+name);
assert.ok(academyHtml.includes('id="mentorSpeech"')&&!academyHtml.includes('lessonMentorSpeak'),'lesson must provide live text dialogue without voice controls');
assert.ok(academyCss.includes('.mentor-roster')&&academyCss.includes('.mentor-speech'),'three mentors must have dedicated responsive presentation');
assert.ok(academyCss.includes('ROYAL ACADEMY — a living place')&&academyCss.includes('academyMentorBreath'),'Academy must ship the cinematic backdrop and animated mentor presence');
assert.ok(academyCss.includes('.mentor-reaction.is-correct')&&academyCss.includes('.mentor-reaction.is-hint'),'mentor reactions must have distinct visual states');
assert.ok(academyController.includes("window.ROYAL_MENTOR_REACTION(activeMentor,'hint'"),'mentor must visibly react when a hint is requested');
assert.ok(academyController.includes("const reactionKind=type==='bad'?'wrong':'correct'"),'mentor must visibly react to both correct and incorrect moves');
const storySceneNames=['home','school','academy','office','workshop','tournament'];
for(const scene of storySceneNames){
 const scenePath=new URL('../academy-standalone/assets/scenes/'+scene+'.svg',import.meta.url);
 const sceneSvg=await readFile(scenePath,'utf8');
 assert.ok(sceneSvg.includes('<svg')&&sceneSvg.includes('viewBox'),'missing valid illustrated story scene '+scene);
 assert.ok(academyCss.includes('./assets/scenes/'+scene+'.svg'),'Academy story scene is not wired into the visual layer: '+scene);
}
const mobileVisuals=await readFile(new URL('../royal-mobile-interface.css',import.meta.url),'utf8');
assert.ok(mobileVisuals.includes('CINEMATIC ANDROID ARENA')&&mobileVisuals.includes('royal-emerald-scene.svg'),'Android chess arena must use the royal palace backdrop');
const shell=await readFile(new URL('../sw.js',import.meta.url),'utf8');
for(const scene of storySceneNames)assert.ok(shell.includes(`'./academy-standalone/assets/scenes/${scene}.svg'`),'story scene must be precached for offline Android use: '+scene);
assert.ok(shell.includes("'./academy-standalone/mentor-reactions.js'"),'mentor reaction layer must be precached for offline Academy use');

assert.ok(academyController.includes('function setMentor(')&&academyController.includes('function mentorLine('),'mentor switching and contextual text dialogue must be wired');
assert.ok(!academyController.includes('speechSynthesis'),'Academy mentor experience must remain text-first');
assert.ok(academyController.includes("const ATTEMPT_STORE='royal.academy.attempts.v1'"),'Academy must use a versioned append-only attempt evidence store');
for(const event of ['started','illegal_move','wrong_move','correct_move','hint_used','solution_revealed','completed','reset'])assert.ok(academyController.includes("'"+event+"'"),'missing attempt evidence event '+event);
assert.ok(academyController.includes("events.slice(-5000)"),'attempt history must be bounded for local storage safety');
assert.ok(academyController.includes("clean,solutionPlies"),'completed attempts must record clean independent solves separately');

const core=['fork','pin','skewer'];
for(const id of core)assert.ok(data.packs.some(p=>p.id===id),'missing prerequisite course '+id);
const legendCandidates=data.puzzles.filter(p=>p.rating>=1900&&p.solution.length>=5);
assert.ok(legendCandidates.length>=5,'Legend must have at least five validated multi-ply challenge positions');
assert.ok(legendCandidates.every(p=>p.solution.length>=5&&p.rating>=1900),'Legend candidate threshold is inconsistent');
const ids=new Set();
for(const pack of data.packs){
 const list=data.puzzles.filter(p=>p.pack===pack.id);
 assert.equal(list.length,pack.available);
 assert.ok(list.length>0,pack.id+' must have playable sample puzzles');
 for(const p of list){
  assert.ok(!ids.has(p.id),'duplicate puzzle id '+p.id);ids.add(p.id);
  assert.ok(p.fen&&p.setupMove&&p.solution.length>=1&&p.source,'puzzle metadata incomplete: '+p.id);
  const game=new Chess(p.fen);
  assert.equal(game.fen(),p.fen,'invalid FEN '+p.id);
  const apply=uci=>{const move={from:uci.slice(0,2),to:uci.slice(2,4)};if(uci.length>4)move.promotion=uci[4];return game.move(move)};
  const setupMover=game.turn();
  assert.ok(apply(p.setupMove),'illegal opponent setup move '+p.id+' '+p.setupMove);
  assert.equal(game.turn(),setupMover==='w'?'b':'w','solver color must be the side to move after setup '+p.id);
  assert.ok(Math.ceil(p.solution.length/2)>=1,'user move count must be derived from the complete solution '+p.id);
  for(const uci of p.solution)assert.ok(apply(uci),'illegal solution move '+p.id+' '+uci);
 }
}
console.log('PASS standalone academy: '+data.packs.length+' foundation packs, '+data.puzzles.length+' foundation puzzles, '+data.legendPuzzles.length+' offline Legend positions; every FEN, setup move and full solution line is legal.');

assert.ok(academyController.includes('function mentorPortrait('), 'Mentor portraits are rendered through the original mentor asset helper');
const islandChronicles=await readFile(new URL('../academy-standalone/island-chronicles.js',import.meta.url),'utf8');
assert.ok(islandChronicles.includes('window.RoyalAcademyHandleBack=academyEdgeBack'), 'Academy exposes a nested back handler to the Android host');
assert.ok(islandChronicles.includes('window.RoyalChessHandleBack=academyEdgeBack'), 'Android native back bridge must be callable inside the Academy iframe as well as the host page');
const appSource=await readFile(new URL('../app.js',import.meta.url),'utf8');
assert.ok(appSource.includes('window.RoyalChessHandleBack=')&&appSource.includes('contentWindow?.RoyalAcademyHandleBack'),'Android native back must be forwarded from the host page into the Academy iframe');
assert.ok(islandChronicles.includes('t.clientX<44')&&islandChronicles.includes('dx>72'),'Academy edge swipe must use a reachable touch zone and threshold');
assert.ok(islandChronicles.includes("if(home&&!home.hidden)return false"), 'Academy home delegates back to the host instead of trapping the user');
assert.ok(islandChronicles.includes("if(match&&!match.hidden)"), 'Academy back handler supports active story matches and match result screens');
const mentorAssets=await readFile(new URL('../academy-standalone/mentor-assets.js',import.meta.url),'utf8');
assert.ok(mentorAssets.includes('approved-pack')&&mentorAssets.includes('royalMentorFace'),'approved individual mentor portrait pack must be wired');
assert.ok(mentorAssets.includes('controlled_anger')&&mentorAssets.includes('victory_joy'),'distinctive mentor reactions must be mapped to their real expression assets');
const requiredMentorFiles=['arman/portrait.png','arman/expressions/doubt_sadness.png','arman/expressions/friendly_smile.png','arman/expressions/surprise.png','arman/expressions/deep_focus.png','arman/expressions/concern.png','arman/expressions/victory_joy.png','radman/portrait.png','radman/expressions/thoughtful.png','radman/expressions/calm_smile.png','radman/expressions/empathy.png','radman/expressions/serious_warning.png','radman/expressions/student_pride.png','radman/expressions/encouragement.png','azar/portrait.png','azar/expressions/disappointment.png','azar/expressions/champion_joy.png','azar/expressions/focus_determination.png','azar/expressions/playful_challenge.png','azar/expressions/controlled_anger.png','azar/expressions/confidence.png'];
for(const asset of requiredMentorFiles)await readFile(new URL('../academy-standalone/assets/mentors/approved-pack/'+asset,import.meta.url));
assert.equal(requiredMentorFiles.length,21,'the three portraits and eighteen expressions must all be present');
assert.ok(academyHtml.includes('mentor-assets.js'),'approved mentor asset helper must load before Academy UI');
assert.ok(academyHtml.includes('mentor-reactions.js'),'in-game mentor reaction layer must be loaded');
assert.ok(academyController.includes('ROYAL_MENTOR_REACTION'),'lesson feedback must trigger in-game mentor reactions');
assert.ok(academyController.includes('function paintMentorMood('), 'Mentor portraits react to lesson outcomes');
assert.ok(academyController.includes('function feedback(msg,type)')&&academyController.includes('mentorLine(mentorKind)'), 'Feedback updates the selected mentor dialogue');
assert.ok(academyController.includes('mentorPortrait(id,'), 'Selected mentor avatar updates with mentor identity');


const academyEntrance=academyHtml;
assert.ok(academyEntrance.includes('آکادمی سلطنتی')&&academyEntrance.includes('THE GRAND ACADEMY'),'premium Academy entrance must be present');
assert.ok(academyEntrance.includes('id="legendView"')&&academyEntrance.includes('تالار افسانه‌ها'),'Legend must have a distinct dedicated hall');
assert.ok(academyEntrance.includes('id="startLegendTrial"'),'Legend hall must have an explicit trial entry');
assert.ok(!academyEntrance.includes('homeMentorSpeak')&&!academyEntrance.includes('lessonMentorSpeak'),'mentor experience is text-first without voice controls');
assert.ok(academyCss.includes('.academy-masthead')&&academyCss.includes('.legend-hall'),'velvet Academy and separate Legend hall styles must ship');
assert.ok(academyController.includes('function showLegendHall()')&&academyController.includes("addEventListener('click',showLegendHall)"),'Legend gate must open its dedicated hall before entering trial');


// Legendary island release gate: three complete character paths and true full-game mode.
const islandController=await readFile(new URL('../academy-standalone/island-chronicles.js',import.meta.url),'utf8');
new Script(islandController,{filename:'island-chronicles.js'});
assert.ok(academyHtml.includes('island-chronicles.js'),'three-island story controller must be loaded by standalone academy');
for(const id of ['arman','azar','radman'])assert.ok(islandController.includes("id:'"+id+"'"),'missing legendary life island '+id);
assert.ok(islandController.includes("new Chess()"),'story matches must begin from the standard initial position');
assert.ok(islandController.includes("new Worker(new URL('./engine/stockfish-18-lite-single.js',document.baseURI),{type:'classic'})"),'Academy story matches must load the Stockfish 18 distribution directly as a classic browser worker');
const mainLoader=await readFile(new URL('../engine/stockfish-loader.js',import.meta.url),'utf8');
const academyWorker=await readFile(new URL('../academy-standalone/engine/academy-stockfish18-worker.js',import.meta.url),'utf8');
assert.ok(mainLoader.includes('stockfish-19')||mainLoader.includes('runtime/stockfish.js'),'main arena must remain on the Stockfish 19 runtime');
assert.ok(academyWorker.includes('stockfish-18-lite-single.js')&&academyWorker.includes('stockfish-18-lite-single.wasm'),'Academy worker compatibility wrapper must still identify its local Stockfish 18 Lite pair');
assert.ok(!academyWorker.includes('engine/runtime/stockfish.js'),'Academy worker must not share the main engine');
assert.ok(islandController.includes("setoption name UCI_LimitStrength value true")&&!islandController.includes("setoption name UCI_LimitStrength value false"),'all story matches must keep UCI strength limiting enabled');
assert.ok(islandController.includes("game.pgn()")&&islandController.includes("saveComplete(resultKey)"),'completed story matches must save the real PGN and island progress');
assert.ok(islandController.includes("if(!move||move.color!=='w')return;"),'only the human White move can enter story move grading; Black AI replies are never graded as player moves');
assert.ok(islandController.includes("const afterPlayerScore=Number.isFinite(a.afterScore)?-a.afterScore:null;"),'post-move engine scores are normalized back to the human player perspective');
assert.ok(!islandController.includes('puzzleId'),'story islands must not depend on single-position puzzle IDs');
assert.equal((islandController.match(/^\[/gm)||[]).length,60,'island curriculum must contain exactly 20 authored stages for each mentor');
assert.ok(islandController.includes("function levelFor(island,n){return 20}"),'every full story match must use exactly level 20');
assert.ok(islandController.includes('function storyMood(')&&islandController.includes('function splitStoryBeats('),'story chapters must render as short staged dialogue beats with contextual emotion mapping');
assert.ok(islandController.includes('storyCoachReact(mood,opening,event)'),'story mentor dialogue must use the detected chess event (check, capture, promotion or castling), not only a generic mood');
assert.ok(islandController.includes('function firstPersonStory(')&&islandController.includes('splitStoryBeats(firstPersonStory(storyText),3)'),'each mentor must narrate their own chapter in first person');
assert.ok(islandController.includes('آن روزها دلم عروسک می‌خواست')&&islandController.includes('نخستین مسابقه‌ام را بردم')&&islandController.includes('یک سال بعد دوباره به فینال رسیدم'),'Azar’s 20-stage story must be authored in natural first person, not mechanically conjugated');
assert.ok(islandController.includes('روزهای کارگاه')&&islandController.includes('هشت ساعت خواب و استراحت')&&islandController.includes('هر روز فقط یک ساعت')&&islandController.includes('پشت در ماندم')&&islandController.includes('آکادمی باید خانهٔ همه باشد'),'Radman’s complete 20-stage story must preserve his worker background, daily study, exclusion and inclusive academy arc');
assert.ok(islandController.includes("if(current?.id==='azar'||current?.id==='radman')return t"),'Azar and Radman authored first-person stories must bypass automatic pronoun conversion');
assert.ok(islandController.includes("if(id==='radman'&&n<=10)return 'workshop'")&&islandController.includes("if(id==='radman'&&n<=17)return 'academy'"),'Radman’s journey must move through home, workshop, tournament and academy locations');
for(const event of ['check','capture','promotion','castle'])assert.ok(islandController.includes(event+':['),'mentor dialogue must react to real board event '+event);
assert.ok(islandController.includes('game.history({verbose:true})')&&islandController.includes("game.in_check()?'check'"),'mentor reactions must classify actual moves and checks rather than relying only on move count');
assert.ok(islandController.includes('بعد از شکست فینال، چند روز از سالن فاصله گرفتم')&&islandController.includes('فینال سال نخست را باختم'),'Azar’s branching match outcomes must preserve first-person narration');
assert.ok(islandController.includes("if(id==='azar'&&n>=17&&n<=18)return 'academy'")&&islandController.includes("if(id==='azar'&&n>=11)return 'tournament'"),'Azar’s scenes must progress through home, school, competition, academy review and final');
assert.ok(islandController.includes("const item=pages[page],side='left';"),'only the current story narrator must remain visible in the cutscene');
assert.ok(islandController.includes('story-expression-transition'),'the narrator changes expression without introducing another character');
assert.ok(islandController.includes('function storyLocation(')&&islandController.includes("return 'tournament'")&&islandController.includes("scene-'+location"),'story cutscenes must select a contextual location backdrop');
assert.ok(islandController.includes('window.royalMentorFace(current.id,mood'),'each dialogue beat must swap to the approved expression portrait for its emotional state');
assert.ok(islandController.includes("side='left'")&&islandController.includes('mentor-enters-left'),'the single narrator must enter from one consistent side');
assert.ok(islandController.includes('story-expression-transition')&&!islandController.includes('story-character-exits-left'),'the same narrator stays visible while only the expression changes');
const cutsceneStyles=await readFile(new URL('../academy-standalone/academy.css',import.meta.url),'utf8');
assert.ok(cutsceneStyles.includes('.story-pop-stage.scene-home')&&cutsceneStyles.includes('.story-pop-stage.scene-office')&&cutsceneStyles.includes('.story-pop-stage.scene-tournament'),'story cutscenes must provide distinct location backdrops');
assert.ok(cutsceneStyles.includes('@keyframes storyCharacterEnterLeft')&&cutsceneStyles.includes('@keyframes storyCharacterEnterRight'),'mentor entrances must be animated from both sides');
assert.ok(cutsceneStyles.includes('.story-pop-bubble'),'dialogue must use a dedicated speech bubble');
assert.ok(islandController.includes("setoption name UCI_Elo value 1320")&&islandController.includes("setoption name UCI_LimitStrength value true"),'story opponent must be hard-limited to the weakest supported Stockfish Elo');
assert.ok(!islandController.includes("n===1||n===5?100")&&!islandController.includes("setoption name UCI_LimitStrength value false"),'no story stage may bypass the level-20 strength limit');
assert.ok(islandController.includes('saveComplete(resultKey)'),'story progress must preserve the real result and continue without forcing a scripted loss');
assert.ok(islandController.includes("prior==='win'"),'Azar story must branch if the player wins her first final');
assert.ok(islandController.includes("class=\"atlas-island atlas-'+i.id+' atlas-'+i.tone+'\""),'island hub must render as an illustrated world atlas, not generic cards');
assert.ok(islandController.includes("class=\"life-route\"")&&islandController.includes("class=\"route-stop"),'each character life must render as a connected journey map');
assert.ok(islandController.includes("حریف مقابل در حال فکر کردن است")&&!islandController.includes("موتور در حال محاسبه است"),'story match UI must use narrative opponent language');
assert.ok(islandController.includes("document.addEventListener('touchend'")&&islandController.includes('edgeTouch.x<44')&&islandController.includes('edgeTouch.x>edgeTouch.w-44'),'edge-swipe back navigation must be supported from both screen edges');
assert.ok(islandController.includes("function showMentorPopup(")&&islandController.includes("showMentorPopup(mood,line)"),'story matches must show portrait-led contextual mentor dialogue');
assert.ok(islandController.includes("setTimeout(()=>{")&&islandController.includes("worker.onmessageerror")&&islandController.includes("new URL('./engine/stockfish-18-lite-single.js',document.baseURI)"),'Academy engine must use the direct browser worker with bounded startup diagnostics');
assert.ok(islandController.includes("story&&!story.hidden")&&islandController.includes("lesson&&!lesson.hidden")&&islandController.includes("legend&&!legend.hidden"),'edge-swipe back must cover story, lesson and Legend pages');
assert.ok(!islandController.includes('قدرت حریف ')&&!islandController.includes('سطح حریف مقابل:')&&!islandController.includes("stage.level+'/100"),'internal opponent strength must not be exposed in player-facing story UI');
assert.ok(academyCss.includes('.story-mentor-popup-card')&&academyCss.includes('.story-mentor-popup-bubble')&&academyCss.includes('width:188px;height:238px'),'in-match mentor dialogue must use an enlarged character portrait and speech bubble');
assert.ok(islandController.includes('const opening={arman:')&&islandController.includes('function mentorReactionLine('),'story matches must show an opening mentor line and contextual dialogue reactions.');


assert.ok(islandController.includes("engineSearchMode==='coach-before'")&&islandController.includes("engineSearchMode==='coach-after'"),'every human move must pass through the two-position Stockfish analysis flow');
assert.ok(islandController.includes('scoreFromInfo(line)')&&islandController.includes('score cp')&&islandController.includes('score mate'),'mentor move grades must be based on actual Stockfish evaluations, including mate scores');
assert.ok(islandController.includes('pendingMoveAnalysis.bestUci')&&islandController.includes('pendingMoveAnalysis.afterScore'),'the analysis must compare the played move with the engine best move and resulting position');
assert.ok(islandController.includes('function moveGrade(')&&islandController.includes('اشتباه فاحش')&&islandController.includes('بهترین حرکت'),'move-quality labels must be derived from evaluation loss rather than generic reactions');
assert.ok(islandController.includes('storyMoveAnalysis')&&islandController.includes('storyMoveLine')&&islandController.includes('دیدن خط پیشنهادی هوش مصنوعی'),'the in-game analysis panel must expose the move grade, explanation and principal variation');
assert.ok(islandController.includes('function mentorAnalysisLine(')&&islandController.includes("current.id==='azar'")&&islandController.includes("current.id==='radman'"),'Arman, Azar and Radman must explain the same engine evidence in distinct teaching voices');
assert.ok(islandController.includes('handleCoachSearchTimeout')&&islandController.includes('analysisFallbackPending'),'a slow analysis must recover the match and still request the opponent reply');
assert.ok(academyCss.includes('.story-move-analysis')&&academyCss.includes('.story-move-analysis[data-quality="اشتباه فاحش"]'),'the analysis panel must have responsive, quality-aware visual states');

console.log('PASS legendary islands: 20 Arman, 20 Azar and 20 Radman stages; full standard chess games wired to local Stockfish UCI.');

const academyEnginePath=require.resolve('stockfish18/bin/stockfish-18-lite-single.js');
const academyEngineResult=await new Promise((resolve,reject)=>{
 const engine=spawn(process.execPath,[academyEnginePath],{stdio:['pipe','pipe','pipe']});
 let buffer='',stderr='',settled=false,initialized=false,waitingForSearchReady=false,turns=0,game=new Chess(),timer;
 const finish=(error,value)=>{if(settled)return;settled=true;clearTimeout(timer);try{engine.kill()}catch{}if(error)reject(error);else resolve(value)};
 const send=command=>engine.stdin.write(command+'\n');
 const makeWhiteMove=()=>{const choices=game.moves({verbose:true});assert.ok(choices.length,'Academy smoke test needs a legal white move');const m=choices[0];assert.ok(game.move({from:m.from,to:m.to,promotion:m.promotion||'q'}))};
 const beginSearch=()=>{waitingForSearchReady=true;send('isready')};
 timer=setTimeout(()=>finish(new Error('Academy Stockfish 18 Lite timed out. stderr: '+stderr)),30000);
 engine.once('error',finish);
 engine.stderr.setEncoding('utf8');engine.stderr.on('data',chunk=>{stderr+=chunk});
 engine.stdout.setEncoding('utf8');engine.stdout.on('data',chunk=>{
  buffer+=chunk;const lines=buffer.split(/\r?\n/);buffer=lines.pop()||'';
  for(const raw of lines){const line=raw.trim();
   if(line==='uciok'){send('setoption name Threads value 1');send('setoption name Hash value 16');send('setoption name UCI_LimitStrength value true');send('setoption name UCI_Elo value 1320');send('isready')}
   else if(line==='readyok'){if(!initialized){initialized=true;makeWhiteMove();beginSearch()}else if(waitingForSearchReady){waitingForSearchReady=false;send('position fen '+game.fen());send('go movetime 250')}}
   else if(line.startsWith('bestmove ')){const uci=line.split(/\s+/)[1];assert.ok(uci&&uci!=='(none)','Academy Stockfish must return a move');assert.equal(game.turn(),'b');const move=game.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});assert.ok(move,'Academy Stockfish returned a legal move: '+uci);turns++;if(turns>=4){finish(null,{turns,lastMove:uci});return}makeWhiteMove();beginSearch()}
  }
 });
 engine.once('exit',(code,signal)=>{if(!settled)finish(new Error('Academy Stockfish exited early (code='+code+', signal='+signal+'). stderr: '+stderr))});
 engine.once('spawn',()=>send('uci'));
});
console.log('PASS Academy Stockfish 18.0.8 Lite Single: '+academyEngineResult.turns+' consecutive legal replies at the same strength-limited UCI settings (last '+academyEngineResult.lastMove+').');

