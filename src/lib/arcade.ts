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
