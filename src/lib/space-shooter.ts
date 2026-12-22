export const ARENA_W = 320, ARENA_H = 240, SHIP_Y = 214, SHIP_W = 24, SHIP_H = 16;
export const ENEMY_W = 22, ENEMY_H = 14, SHOOTER_TICK_MS = 40;
export type Alien = { id: number; col: number; x: number; y: number; value: number };
export type Shot = { id: number; x: number; y: number };
export type Shooter = {
  shipX: number; enemies: Alien[]; shots: Shot[]; hostile: Shot[];
  heading: -1 | 1; score: number; wave: number; lives: number; over: boolean;
  fireCooldown: number; enemyCooldown: number; shield: number; nextId: number;
};
export type ShooterInput = { move: number; aim: number | null; fire: boolean };
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function formation(): Alien[] {
  return Array.from({ length: 21 }, (_, id) => ({
    id, col: id % 7, x: 23 + (id % 7) * 39, y: 22 + Math.floor(id / 7) * 25,
    value: 30 - Math.floor(id / 7) * 10,
  }));
}
export function newShooter(): Shooter {
  return { shipX: ARENA_W / 2, enemies: formation(), shots: [], hostile: [], heading: 1,
    score: 0, wave: 1, lives: 3, over: false, fireCooldown: 0, enemyCooldown: 36, shield: 0, nextId: 1 };
}
export function positionShip(s: Shooter, x: number): Shooter {
  return { ...s, shipX: clamp(x, SHIP_W / 2 + 4, ARENA_W - SHIP_W / 2 - 4) };
}
function moveFormation(s: Shooter): Shooter {
  const speed = Math.min(2.3, 0.9 + (s.wave - 1) * 0.12 + (21 - s.enemies.length) * 0.03);
  const dx = speed * s.heading;
  const edge = s.enemies.some(e => e.x + dx < 8 || e.x + dx + ENEMY_W > ARENA_W - 8);
  if (edge) return { ...s, heading: s.heading === 1 ? -1 : 1,
    enemies: s.enemies.map(e => ({ ...e, y: e.y + 10 })) };
  return { ...s, enemies: s.enemies.map(e => ({ ...e, x: e.x + dx })) };
}
function firePlayer(s: Shooter, fire: boolean): Shooter {
  const cooldown = Math.max(0, s.fireCooldown - 1);
  if (!fire || cooldown || s.shots.length >= 5) return { ...s, fireCooldown: cooldown };
  return { ...s, shots: [...s.shots, { id: s.nextId, x: s.shipX, y: SHIP_Y - 6 }],
    nextId: s.nextId + 1, fireCooldown: 5 };
}
function fireEnemy(s: Shooter, random: () => number): Shooter {
  const cooldown = Math.max(0, s.enemyCooldown - 1);
  if (cooldown || !s.enemies.length || s.hostile.length >= 10) return { ...s, enemyCooldown: cooldown };
  // The lowest still-living alien in each column can shoot.
  const front = s.enemies.filter(e => !s.enemies.some(other => other.col === e.col && other.y > e.y));
  const alien = front[Math.min(front.length - 1, Math.floor(random() * front.length))];
  return { ...s, hostile: [...s.hostile, { id: s.nextId, x: alien.x + ENEMY_W / 2, y: alien.y + ENEMY_H }],
    nextId: s.nextId + 1, enemyCooldown: Math.max(13, 35 - s.wave * 2) + Math.floor(random() * 9) };
}
function playerHits(s: Shooter): Shooter {
  let enemies = s.enemies, score = s.score;
  const shots = s.shots.map(b => ({ ...b, y: b.y - 9 })).filter(b => {
    if (b.y < -8) return false;
    const hit = enemies.find(e => b.x >= e.x - 2 && b.x <= e.x + ENEMY_W + 2
      && b.y <= e.y + ENEMY_H && b.y + 12 >= e.y);
    if (!hit) return true;
    enemies = enemies.filter(e => e.id !== hit.id);
    score += hit.value;
    return false;
  });
  return { ...s, enemies, score, shots };
}
function nextWave(s: Shooter): Shooter {
  return { ...s, wave: s.wave + 1, enemies: formation(), shots: [], hostile: [], heading: 1,
    enemyCooldown: 30, fireCooldown: 0, shield: 18 };
}
function loseLife(s: Shooter, breached: boolean): Shooter {
  const lives = s.lives - 1;
  return { ...s, lives, over: lives <= 0, hostile: [], shield: 24,
    ...(breached ? { enemies: formation(), heading: 1 as const, shots: [], enemyCooldown: 36 } : {}) };
}
function hostileHits(s: Shooter): Shooter {
  const speed = Math.min(5, 2.5 + s.wave * 0.2);
  const hostile = s.hostile.map(b => ({ ...b, y: b.y + speed })).filter(b => b.y <= ARENA_H + 8);
  const shield = Math.max(0, s.shield - 1);
  const next = { ...s, hostile, shield };
  if (s.enemies.some(e => e.y + ENEMY_H >= SHIP_Y)) return loseLife(next, true);
  if (!shield && hostile.some(b => Math.abs(b.x - s.shipX) <= SHIP_W / 2 + 2
    && b.y + 6 >= SHIP_Y && b.y - 3 <= SHIP_Y + SHIP_H)) return loseLife(next, false);
  return next;
}
export function shooterStep(s: Shooter, input: ShooterInput, random = Math.random): Shooter {
  if (s.over) return s;
  const ship = positionShip(s, input.aim ?? s.shipX + input.move * 5);
  const firing = fireEnemy(firePlayer(moveFormation(ship), input.fire), random);
  const hit = playerHits(firing);
  return hit.enemies.length === 0 ? nextWave(hit) : hostileHits(hit);
}
