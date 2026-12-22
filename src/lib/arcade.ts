export type Point = readonly [number, number];
export type Direction = 'up' | 'down' | 'left' | 'right';
export type Level = { project: string; url: string; board: readonly string[]; description: { en: string; id: string } };
export type Game = { position: Point; linked: number; moves: number };
export const levels: readonly Level[] = [
  {project:'HeLa',url:'https://hela.my.id',board:['S..#..','.#....','..A#..','..#...','.....B','...#.G'],description:{en:'Connect a scoped client to its tool gateway, then reach the runtime.',id:'Hubungkan klien dengan tool gateway, lalu capai runtime.'}},
  {project:'Moneta',url:'https://moneta.glassgallery.my.id/',board:['S.#...','..#A..','...#..','.#....','..B.#.','.....G'],description:{en:'Route a checkout event through verification before reconciliation.',id:'Rutekan event checkout lewat verifikasi sebelum rekonsiliasi.'}},
  {project:'AFU.ID',url:'https://afu.id',board:['S.....','.###..','..A...','..#.#.','B.#...','....#G'],description:{en:'Move a request from the client through the API to production.',id:'Kirim request dari klien melalui API menuju produksi.'}},
  {project:'HYstory',url:'https://hystory.id',board:['S..#..','.#...A','.#.#..','...#..','..B...','...#.G'],description:{en:'Validate the webhook and update the transaction state safely.',id:'Validasi webhook dan perbarui status transaksi dengan aman.'}},
];
const deltas: Record<Direction, Point> = {up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
export function tileAt(level: Level, position: Point) {
  const [x,y] = position;
  return level.board[y]?.[x] ?? '#';
}
export function locate(level: Level, value: string): Point {
  const y = level.board.findIndex(row => row.includes(value));
  if (y < 0) throw new Error('Missing tile: '+value);
  return [level.board[y].indexOf(value),y];
}
export function newGame(level: Level): Game { return {position: locate(level,'S'),linked:0,moves:0}; }
export function isComplete(level: Level, game: Game) { return game.linked === 2 && tileAt(level,game.position) === 'G'; }
export function moveGame(level: Level, game: Game, direction: Direction): Game {
  if (isComplete(level,game)) return game;
  const [dx,dy] = deltas[direction];
  const position: Point = [game.position[0]+dx,game.position[1]+dy];
  const tile = tileAt(level,position);
  if (tile === '#' || (tile === 'G' && game.linked < 2)) return game;
  const linked = tile === 'A' && game.linked === 0 ? 1 : tile === 'B' && game.linked === 1 ? 2 : game.linked;
  return {position, linked, moves:game.moves+1};
}

const movement: Direction[] = ['up','down','left','right'];

export function canSolve(level: Level): boolean {
  const start=newGame(level), queue=[start], seen=new Set<string>();
  for(let i=0;i<queue.length;i++){
    const game=queue[i], key=game.position.join(',')+':'+game.linked;
    if(seen.has(key))continue;
    seen.add(key);
    if(isComplete(level,game))return true;
    for(const direction of movement){
      const next=moveGame(level,game,direction);
      if(next!==game)queue.push(next);
    }
  }
  return false;
}
export function createRoutingLevel(template: Level, random:()=>number=Math.random): Level {
  // Bounded search: create fresh layouts, then accept only a playable route.
  for(let attempt=0;attempt<32;attempt++){
    const cells=Array.from({length:34},(_,i)=>i+1);
    for(let i=cells.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [cells[i],cells[j]]=[cells[j],cells[i]];
    }
    const tiles=Array<string>(36).fill('.');
    tiles[0]='S'; tiles[35]='G';
    tiles[cells[0]]='A'; tiles[cells[1]]='B';
    const walls=5+Math.floor(random()*4);
    for(const pos of cells.slice(2,2+walls))tiles[pos]='#';
    const board=Array.from({length:6},(_,i)=>tiles.slice(i*6,i*6+6).join(''));
    const candidate={...template,board};
    if(canSolve(candidate))return candidate;
  }
  // Original four templates have independent solvability tests.
  return template;
}
export function createRoutingRound(random:()=>number=Math.random): Level[] {
  return levels.map(level=>createRoutingLevel(level,random));
}
