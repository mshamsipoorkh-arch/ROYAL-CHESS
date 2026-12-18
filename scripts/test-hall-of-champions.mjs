import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
const css=await readFile(new URL('../hall-of-champions.css',import.meta.url),'utf8');
const referenceCss=await readFile(new URL('../hall-reference.css',import.meta.url),'utf8');
const responsiveCss=await readFile(new URL('../hall-responsive.css',import.meta.url),'utf8');
const mobileInterfaceCss=await readFile(new URL('../royal-mobile-interface.css',import.meta.url),'utf8');
const referenceJs=await readFile(new URL('../hall-reference.js',import.meta.url),'utf8');
const js=await readFile(new URL('../hall-of-champions.js',import.meta.url),'utf8');
const builder=await readFile(new URL('../scripts/build-web.mjs',import.meta.url),'utf8');
const sw=await readFile(new URL('../sw.js',import.meta.url),'utf8');
const app=await readFile(new URL('../app.js',import.meta.url),'utf8');
const personality=await readFile(new URL('../legend-personality.js',import.meta.url),'utf8');
const personalityCss=await readFile(new URL('../legend-personality.css',import.meta.url),'utf8');
const portraitSheet=await readFile(new URL('../assets/legend-portraits.webp',import.meta.url));
assert.ok(portraitSheet.length>5000&&portraitSheet.subarray(0,4).toString('ascii')==='RIFF'&&portraitSheet.subarray(8,12).toString('ascii')==='WEBP','the ten-character offline WebP portrait atlas must be present');
for(const id of ['fischer','kasparov','tal','karpov','capablanca','alekhine','anand','carlsen','polgar']){
  assert.ok(personalityCss.includes('.portrait-'+id+'{--portrait-position:')&&!personalityCss.includes('legend-remote-'+id+'-ready')&&!personality.includes('portraitSources'),'each grandmaster portrait must wait for full remote image load and retain an offline atlas fallback: '+id);
}
assert.ok(html.includes('id="openChampionsHall"'),'home screen must expose Hall of Champions');
assert.ok(html.indexOf('id="openBluetoothDuel"')<html.indexOf('id="openChampionsHall"')&&html.indexOf('id="openChampionsHall"')<html.indexOf('id="openAcademy"'),'Hall card must sit between Bluetooth duel and Academy');
assert.ok((html.match(/hall-of-champions\.css/g)||[]).length===1,'Hall stylesheet must be linked once');
assert.ok(html.includes('id="championsHall"')&&html.includes('id="championsGrid"')&&html.includes('id="championDetail"'),'dedicated Arena of Legends screen must exist');
assert.ok(html.includes('hall-of-champions.css')&&html.includes('hall-of-champions.js'),'hall assets must be linked');
for(const id of ['fischer','kasparov','tal','karpov','capablanca','alekhine','anand','carlsen','polgar'])assert.ok(js.includes("id:'"+id+"'"),'missing grandmaster '+id);
assert.ok(js.includes("id:'angry-robot'")&&js.includes("fa:'ربات خشمگین'"),'tenth opponent must be Angry Robot');
assert.ok(js.includes('function renderGrid()')&&js.includes('function renderDetail()')&&js.includes('function openHall()')&&js.includes('function enterHall()')&&js.includes('function backToIntro()'),'two-stage entry and hall selection/profile details must be interactive');
assert.ok(js.includes('window.RoyalChessCloseChampions')&&js.includes('window.RoyalChessHandleBack'),'hall must support Android back');
assert.ok(js.includes('data-intro-champion')&&js.includes("$('championsIntro')?.addEventListener('click'"),'entry portraits must be real selectable controls that open the selected master profile');
assert.ok(html.includes('data-intro-champion="angry-robot"'),'the central robot must also be selectable from the entry screen');
assert.ok(referenceCss.includes('touch-action:manipulation')&&referenceCss.includes('scroll-snap-type:x proximity'),'touch devices must support native touch selection and snap scrolling');
assert.ok(referenceCss.includes('background-size:cover,500% 200%!important')&&responsiveCss.includes('var(--portrait-position,0% 0%)!important'),'independent online portraits must layer over the bundled offline atlas fallback');
assert.ok(css.includes('.champions-grid')&&css.includes('.legend-robot-card')&&css.includes('@media(max-width:520px)')&&css.includes('.intro-robot-portrait{position:relative;width:100%;height:clamp(160px,30vh,330px);background-image:var(--legend-portrait-image,var(--legend-portrait-sheet))'),'arena must be responsive and give the robot its own image with offline fallback');
assert.ok(html.includes('id="championsIntro"')&&html.includes('id="enterChampionsHall"')&&html.includes('id="introGrandmastersLeft"')&&html.includes('id="introGrandmastersRight"'),'reference entry screen must exist and lead into the hall');
assert.ok(js.includes("let selected=champions[0]")&&js.includes("champions.map((p,i)=>card(p,i)),card(robot,9,true)"),'inner hall opens on Fischer and renders all nine grandmasters followed by the tenth robot');
assert.ok(css.includes('.intro-lineup')&&css.includes('.intro-right')&&css.includes('grid-template-columns:repeat(10,minmax(0,1fr))'),'both reference screens and the ten-card one-row inner hall must be styled');
assert.ok(builder.includes("'hall-of-champions.css'")&&builder.includes("'hall-of-champions.js'"),'web build must bundle both hall assets');
assert.ok(builder.includes("'hall-reference.css'")&&builder.includes("'hall-responsive.css'"),'Android/web bundle must include both linked reference and responsive Hall stylesheets');
assert.ok(sw.includes('./hall-of-champions.css')&&sw.includes('./hall-of-champions.js'),'offline service worker must precache hall assets');
assert.ok(app.includes('window.RoyalChessStartLegend')&&app.includes('activeLegendProfile'),'selected legend must launch the existing chess arena with profile context');
assert.ok(html.includes('legend-personality.js')&&html.includes('legend-personality.css'),'personality layer must load in the application');
assert.ok(personality.includes('value \'+(active?5:1)')&&personality.includes('chooseMove')&&personality.includes('styleBonus'),'grandmaster profiles use MultiPV style selection and restore normal search outside the Hall');
assert.ok(personality.includes('legendCompanion')&&personality.includes('MutationObserver'),'a live portrait companion must join matches and react to moves');
assert.ok(personalityCss.includes("assets/legend-portraits.webp")&&personalityCss.includes('portrait-kasparov')&&personalityCss.includes('portrait-angry-robot')&&personalityCss.includes('background-size:cover,500% 200%'),'independent portraits layer over the offline WebP atlas in all portrait components');
assert.doesNotThrow(()=>new Function(personality),'grandmaster personality script must parse');
assert.ok(sw.includes('legend-personality.js')&&sw.includes('./assets/legend-portraits.webp'),'personality layer and actual WebP portrait sprite must be cached offline');
assert.ok(builder.includes('legend-personality.js')&&builder.includes('legend-personality.css')&&builder.includes("join(root, 'assets')"),'web build must package personality and portrait assets');
const intro=html.slice(html.indexOf('<main id="championsIntro"'),html.indexOf('<main id="championsHall"'));
assert.ok(intro.indexOf('introGrandmastersLeft')<intro.indexOf('class="intro-robot"')&&intro.indexOf('class="intro-robot"')<intro.indexOf('introGrandmastersRight'),'entry lineup must place the Angry Robot between left and right master groups');
assert.ok(js.includes('champions.slice(0,5)')&&js.includes('champions.slice(5,9)'),'entry reference must show five masters left and four masters right');
assert.ok(referenceCss.includes('grid-template-columns:repeat(5,minmax(0,1fr))')&&referenceCss.includes('grid-template-columns:repeat(4,minmax(0,1fr))'),'phone entry layout must preserve five masters and four masters in readable groups');
assert.ok(referenceCss.includes('Mobile Hall repair v2')&&referenceCss.includes('flex-flow:row nowrap!important')&&referenceCss.includes('scroll-snap-type:x mandatory!important')&&referenceCss.includes('flex:0 0 94px!important'),'phone interior preserves the reference single-row horizontal pedestal gallery');
assert.ok(html.includes('hall-reference.js')&&builder.includes("'hall-reference.js'")&&sw.includes('./hall-reference.js'),'reference interaction adapter is loaded, bundled and precached');
assert.ok(html.indexOf('hall-reference.css')<html.indexOf('hall-responsive.css'),'authoritative responsive Hall layout must load after all other Hall styles');
assert.ok(responsiveCss.includes('grid-template-columns:minmax(0,5fr) minmax(95px,1fr) minmax(0,4fr)'),'tablet landscape preserves five masters, central robot and four masters');
assert.ok(responsiveCss.includes('grid-template-columns:repeat(10,minmax(0,1fr))')&&responsiveCss.includes('grid-template-rows:minmax(0,1fr)'),'tablet landscape fits the ten inner-hall pedestals in one ordered row');
assert.ok(responsiveCss.includes('background-size:cover,500% 200%!important')&&responsiveCss.includes('var(--portrait-position,100% 100%)')&&responsiveCss.includes('.champions-hall .legend-detail-portrait{background-size:cover,500% 200%!important'),'robot, master and detail portraits layer independent images over precise offline fallback crops');
assert.ok(responsiveCss.includes('replace flat cards with portrait pedestals')&&responsiveCss.includes('.legend-champion-card:before')&&responsiveCss.includes('clip-path:polygon'),'both Hall screens use architectural portrait pedestals rather than flat horizontal cards');
assert.ok(responsiveCss.includes('orientation:portrait')&&responsiveCss.includes('max-width:700px'),'portrait tablet and phone layouts have independent responsive rules');
assert.ok(referenceJs.includes('window.RoyalChessHallReference={ready:true')&&referenceJs.includes('.legend-start-btn,.legend-challenge-btn')&& !referenceJs.includes('legendStartMatch') && !referenceJs.includes('window.alert'),'reference adapter initializes without inventing parallel actions');
assert.ok(referenceJs.includes('ArrowLeft')&&referenceJs.includes('ArrowRight')&&referenceJs.includes('dataset.referenceHotspot'),'reference controls support keyboard navigation and accessible hotspot labels');
assert.ok(portraitSheet.subarray(0,4).toString('ascii')==='RIFF'&&portraitSheet.subarray(8,12).toString('ascii')==='WEBP','offline portrait atlas must be a valid WebP asset');

for(const id of ['fischer','kasparov','tal','karpov','capablanca','alekhine','anand','carlsen','polgar']){
  assert.ok(personalityCss.includes('.portrait-'+id+'{--portrait-position:')&&!personalityCss.includes('legend-remote-'+id+'-ready')&&!personality.includes('portraitSources'),'detail portrait has a stable offline portrait atlas: '+id);
}




assert.ok(mobileInterfaceCss.includes('home-palace-mobile.webp')&&mobileInterfaceCss.includes('hall-interior-mobile.webp'),'the Hall entrance and inner museum use the two bundled palace views');
assert.ok(mobileInterfaceCss.includes('.champions-hall:before')&&mobileInterfaceCss.includes('filter:blur(18px)'),'inner Hall background is treated as a dimmed atmospheric texture beneath interactive content');
console.log('PASS Hall of Champions: two reference-matched screens, nine grandmasters, tenth robot, ten-pedestal gallery, responsive layout, offline assets and launch integration.');


assert.ok(mobileInterfaceCss.includes('Mobile Hall repair v2')&&mobileInterfaceCss.includes('flex-flow:row nowrap!important')&&mobileInterfaceCss.includes('flex:0 0 94px!important'),'last-loaded phone stylesheet enforces the reference single-row ten-pedestal gallery');
assert.ok(referenceCss.includes('overflow-y:auto!important')&&referenceCss.includes('champions-grid{')&&referenceCss.includes('champion-detail{')&&referenceCss.includes('scroll-snap-align:center!important'),'phone Hall must keep page details vertically scrollable while the pedestal row scrolls horizontally');
assert.ok(js.includes('async function launchSelected')&&js.includes('await window.RoyalChessStartLegend(profile)')&&js.includes("document.body.classList.contains('arena-active')")&&js.includes('catch(error)'),'Hall launch must await a real arena activation and preserve the Hall if launch fails');
console.log('PASS mobile Hall regression: reference single-row pedestal gallery and guarded async match launch.');
