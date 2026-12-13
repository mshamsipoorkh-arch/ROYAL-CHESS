/* Royal Chess — independent, offline SVG piece families.
   Each family supplies its own six silhouettes for both colors; no CSS recoloring of one base set. */
(()=>{
 const root=window.ChessmenPieceSets||(window.ChessmenPieceSets={});
 const palettes={w:{fill:"#fff8e8",stroke:"#303b36",accent:"#c59a43",cut:"#d9d2c1"},b:{fill:"#202a2d",stroke:"#d0b16a",accent:"#e2c36e",cut:"#53615a"}};
 const paths={
  king:{
   classic:'<path d="M22 42h6V31h-6v-5h6v-6h5v6h6v5h-6v11h6l5 8H17z"/><path d="M18 53h32l5 6H13z"/>',
   neo:'<path d="M25 42 29 30 25 26 31 16 37 26 33 30 37 42 45 50H17z"/><path d="M17 53h28l7 7H10z"/><path d="M29 12h5v15h-5zM24 17h15v5H24z"/>',
   ornate:'<path d="M25 42q-3-7 2-13l-3-7 7-9 7 9-3 7q5 6 2 13l9 8H16z"/><path d="M15 53h34l6 7H9z"/><path d="M31 8v17M23 16h16" fill="none" stroke-width="2.5"/>'
  },
  queen:{
   classic:'<path d="M17 24 21 43h28l4-19-9 8-7-13-7 13z"/><path d="M19 48h32l5 6H14zM12 57h46v5H12z"/><circle cx="17" cy="19" r="4"/><circle cx="31" cy="13" r="4"/><circle cx="46" cy="19" r="4"/>',
   neo:'<path d="m13 22 12 9 7-18 8 18 12-9-5 24H18z"/><path d="M17 50h30l8 9H9z"/><circle cx="13" cy="17" r="3"/><circle cx="32" cy="8" r="4"/><circle cx="51" cy="17" r="3"/>',
   ornate:'<path d="M14 23q8 2 12 10l6-19 7 19q5-8 12-10l-5 23H19z"/><path d="M17 49h30l7 7H10zM9 59h46v4H9z"/><circle cx="13" cy="18" r="3.5"/><circle cx="32" cy="9" r="4.5"/><circle cx="51" cy="18" r="3.5"/><path d="M23 38h18" fill="none" stroke-width="2"/>'
  },
  rook:{
   classic:'<path d="M16 15h8v8h6v-8h8v8h6v-8h8v15l-5 5v11H19V35l-5-5z"/><path d="M18 49h32l5 8H13zM10 60h48v4H10z"/>',
   neo:'<path d="M13 12h10v10h7V12h6v10h7V12h8v20l-7 7v9H18v-9l-5-7z"/><path d="M16 51h32l8 8H8z"/><path d="M23 29h18v15H23z" fill="none" stroke-width="2"/>',
   ornate:'<path d="M14 13h9v9h6v-9h7v9h6v-9h9v18l-5 6v10H19V37l-5-6z"/><path d="M17 50h30l7 7H10zM8 60h48v4H8z"/><path d="M22 38h20M25 42h14" fill="none" stroke-width="2"/>'
  },
  bishop:{
   classic:'<path d="M32 9c-9 8-15 17-13 25 1 5 5 8 9 10l-5 5h18l-5-5c5-3 8-7 8-12 0-8-5-16-12-23z"/><path d="M19 51h26l7 7H12zM9 60h46v4H9z"/><path d="m37 18-11 17" fill="none" stroke-width="3"/>',
   neo:'<path d="M32 8 15 35l10 12h14l10-12z"/><path d="M23 47h18l7 9H16zM10 60h44v4H10z"/><path d="m36 17-9 17" fill="none" stroke-width="3"/>',
   ornate:'<path d="M32 8q-19 17-17 29 1 7 10 11l-5 5h24l-5-5q9-5 10-12Q50 24 32 8z"/><path d="M18 52h28l7 6H11zM8 61h48v4H8z"/><path d="M32 15v23M25 25h14" fill="none" stroke-width="1.8"/>'
  },
  knight:{
   classic:'<path d="M17 48q-4-10 2-19l-5-8q14-5 23 1 10 7 9 19l8 9H15z"/><path d="M15 51h34l6 7H9zM8 60h48v4H8z"/><path d="m22 25 8 6-7 1M37 31l5 4" fill="none" stroke-width="2.5"/>',
   neo:'<path d="m15 48 5-18-8-10 19-8 13 10-2 18 12 11H13z"/><path d="M15 52h34l7 8H8z"/><path d="m23 24 10 8-8 1M38 29l5 5" fill="none" stroke-width="2.5"/>',
   ornate:'<path d="M17 48q-5-11 3-21l-7-9q18-8 30 5 8 9 3 21l8 8H14z"/><path d="M15 52h34l7 7H8zM8 61h48v4H8z"/><path d="m22 24 10 7-8 2M38 29l5 5M18 17l-5-5" fill="none" stroke-width="2"/>'
  },
  pawn:{
   classic:'<circle cx="32" cy="19" r="9"/><path d="M25 30h14l-2 8q-1 5 5 9l5 4H17l5-4q6-4 5-9z"/><path d="M17 52h30l7 7H10zM8 61h48v4H8z"/>',
   neo:'<circle cx="32" cy="18" r="10"/><path d="m24 31 16 0 2 11 8 9H14l8-9z"/><path d="M16 53h32l7 7H9z"/>',
   ornate:'<circle cx="32" cy="18" r="9"/><path d="M23 30h18q-3 8 2 14l7 7H14l7-7q5-6 2-14z"/><path d="M17 52h30l7 7H10zM8 61h48v4H8z"/><path d="M26 18h12" fill="none" stroke-width="1.5"/>'
  }
 };
 function makeArt(type,color,family){
  const p=palettes[color],d=paths[type][family];
  const ornament=family==='ornate'?'<path d="M14 55h36M18 58h28" fill="none" stroke="'+p.accent+'" stroke-width="1.5"/>':'';
  return {viewBox:"0 0 64 68",body:'<g stroke="'+p.stroke+'" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="'+p.fill+'">'+d+ornament+'</g><g fill="'+p.accent+'"><circle cx="32" cy="5" r="1.8"/></g>'};
 }
 const types={K:"king",Q:"queen",R:"rook",B:"bishop",N:"knight",P:"pawn"};
 for(const [id,family] of [["classic-staunton","classic"],["neo-classic","neo"],["royal-ornate","ornate"]]){
  const pieces={};for(const color of ["w","b"])for(const [letter,type] of Object.entries(types))pieces[color+letter]=makeArt(type,color,family);
  root[id]={name:id,pieces};
 }
 window.RoyalChessPieceFamiliesReady=true;
})();
