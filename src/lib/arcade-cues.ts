import type {Cue} from './arcade-sfx';
import type {Snake,Paddle,PaddleMode} from './retro-arcade';
import type {Shooter} from './space-shooter';

export function snakeCue(before:Snake,after:Snake):Cue|null {
 if(before.over||before===after)return null;
 if(after.over)return after.won?'win':'over';
 if(after.score>before.score)return 'eat';
 return after.direction!==before.direction?'turn':null;
}

export function paddleCue(mode:PaddleMode,before:Paddle,after:Paddle):Cue|null {
 if(before.over||before===after)return null;
 if(after.over)return after.won?'win':'over';
 if(after.lives<before.lives)return 'life';
 if(after.score>before.score)return mode==='pong'?'point':after.round>before.round?'wave':'brick';
 if(Math.sign(before.velocity.y)!==Math.sign(after.velocity.y))return 'paddle';
 if(Math.sign(before.velocity.x)!==Math.sign(after.velocity.x))return 'wall';
 return null;
}

export function shooterCue(before:Shooter,after:Shooter):Cue|null {
 if(before.over||before===after)return null;
 if(after.over)return 'over';
 if(after.lives<before.lives)return 'life';
 if(after.wave>before.wave)return 'wave';
 if(after.score>before.score)return 'hit';
 if(after.fireCooldown>before.fireCooldown)return 'fire';
 if(after.hostile.some(shot=>!before.hostile.some(old=>old.id===shot.id)))return 'enemyFire';
 return null;
}
