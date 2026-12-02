/*
  ARCADE GAME LIST: edit this file to change which games show up at ayank.org/games

  - Turn a game off:   change  on: true  to  on: false
  - Reorder games:     move a line up or down (the first game "on" opens by default)
  - Rename a tab:      change the name text
  - Change a colour:   change the color hex code

  Every game lives in its own file in this folder (the "files" list).
  To add a brand-new game later, drop its .js file in here and add a line below.
*/
Arcade.list = [
  { id:'snake',   name:'Snake',        color:'#2EAD62', on:true,  files:['snake.js'] },
  { id:'glowbug', name:'Glowbug',      color:'#E8B10A', on:true,  files:['glowbug.js'] },
  { id:'hoops',   name:'Hoops',        color:'#F07A2B', on:true,  files:['hoops.js'] },
  { id:'chess',   name:'Chess vs AI',  color:'#7C5CE0', on:true,  files:['chess-engine.js','chess.js'] },
  { id:'bricks',  name:'Brick Break',  color:'#E2445C', on:true,  files:['bricks.js'] },
  { id:'mines',   name:'Mines',        color:'#3A8DDE', on:true,  files:['mines.js'] },
  { id:'four',    name:'Four in a Row',color:'#D94F8C', on:true,  files:['four.js'] },
  { id:'doubles', name:'Doubles',      color:'#C9922E', on:true,  files:['doubles.js'] },
];

/* Tab icons (simple line drawings). A game without one gets a plain dot. */
Arcade.icons = {
  snake:'<path d="M4 18h6a3 3 0 000-6H8a3 3 0 010-6h10"/><circle cx="19.5" cy="6" r="1.6" fill="currentColor" stroke="none"/>',
  glowbug:'<path d="M3 4h7v6H6v4h4M21 4h-7v6h4v4h-4M3 20h18"/><circle cx="12" cy="14" r="2" fill="currentColor" stroke="none"/>',
  hoops:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c3 2.6 3 10.2 0 12.8M18.4 5.6c-3 2.6-3 10.2 0 12.8"/>',
  chess:'<path d="M9 4h6l-1 3h-4zM10 7c-1.5 3-1.5 6 0 8h4c1.5-2 1.5-5 0-8M8 15h8l1 3H7zM6 18h12v2H6z"/>',
  bricks:'<rect x="3" y="4" width="8" height="4" rx="1"/><rect x="13" y="4" width="8" height="4" rx="1"/><rect x="8" y="10" width="8" height="4" rx="1"/><path d="M8 20h8"/><circle cx="12" cy="17" r="1.4" fill="currentColor" stroke="none"/>',
  mines:'<circle cx="12" cy="13" r="6"/><path d="M12 3v4M12 19v2M4 13H2M22 13h-2M6.3 7.3L5 6M17.7 7.3L19 6"/><circle cx="10" cy="11" r="1.2" fill="currentColor" stroke="none"/>',
  four:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1.8"/><circle cx="16" cy="9" r="1.8"/><circle cx="8" cy="15" r="1.8" fill="currentColor"/><circle cx="16" cy="15" r="1.8" fill="currentColor"/>',
  doubles:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2" fill="currentColor"/>'
};
