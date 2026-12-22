'use client';

import { useEffect, useRef } from 'react';
import { useNaturalBlink } from '@/hooks/use-natural-blink';

/**
 * The logo stays fixed. Only the two pupils move, using local pointer
 * coordinates; nothing is persisted, transmitted, or attached to the cursor.
 */
export default function BlotcatLogo() {
  const logo = useRef<SVGSVGElement>(null);
  const pupils = useRef<SVGGElement>(null);
  const eyeGroup = useRef<SVGGElement>(null);
  useNaturalBlink(eyeGroup);

  useEffect(() => {
    const face = logo.current;
    const eyes = pupils.current;
    if (!face || !eyes) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let position: {x:number; y:number} | null = null;
    const reset = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      position = null;
      eyes.setAttribute('transform','translate(0 0)');
    };
    const render = () => {
      frame = 0;
      if (!position || reduced.matches || document.hidden) { reset(); return; }
      const rect = face.getBoundingClientRect();
      const dx = position.x - (rect.left + rect.width / 2);
      const dy = position.y - (rect.top + rect.height * .54);
      // Gradual response close to the logo, capped circular movement inside each eye.
      const scale = 1.75 / Math.max(44, Math.hypot(dx,dy));
      eyes.setAttribute('transform',`translate(${(dx*scale).toFixed(2)} ${(dy*scale).toFixed(2)})`);
    };
    const aim = (event:PointerEvent) => {
      if (reduced.matches || document.hidden) return;
      position = {x:event.clientX,y:event.clientY};
      if (!frame) frame = requestAnimationFrame(render);
    };
    const leave = (event:PointerEvent) => {
      if (event.pointerType === 'mouse' && !event.relatedTarget) reset();
    };
    window.addEventListener('pointermove',aim,{passive:true});
    window.addEventListener('pointerdown',aim,{passive:true});
    window.addEventListener('pointerout',leave,{passive:true});
    window.addEventListener('blur',reset);
    document.addEventListener('visibilitychange',reset);
    reduced.addEventListener('change',reset);
    return () => {
      reset();
      window.removeEventListener('pointermove',aim);
      window.removeEventListener('pointerdown',aim);
      window.removeEventListener('pointerout',leave);
      window.removeEventListener('blur',reset);
      document.removeEventListener('visibilitychange',reset);
      reduced.removeEventListener('change',reset);
    };
  }, []);

  return <svg ref={logo} data-blotcat-logo width="32" height="32" viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
    <path d="M7 20 5.5 6 17 12a20 20 0 0 1 6 0L34.5 6 33 20c3 10-4 15-13 15S4 30 7 20Z" fill="var(--color-text)" stroke="var(--color-paper-3)" strokeWidth="1.35" strokeLinejoin="round"/>
    <path d="m8.2 10.5 6.1 4.7-5.3 1.1Zm23.6 0-6.1 4.7 5.3 1.1Z" fill="var(--color-accent-2)"/>
    <g ref={eyeGroup} className="blotcat-eyes" data-blotcat-eyes data-blink="open">
    <ellipse cx="13.8" cy="22" rx="4.5" ry="4" fill="var(--color-paper-3)"/>
    <ellipse cx="26.2" cy="22" rx="4.5" ry="4" fill="var(--color-paper-3)"/>
    <g ref={pupils} data-blotcat-pupils transform="translate(0 0)">
      <circle cx="13.8" cy="22" r="1.9" fill="var(--color-text)"/>
      <circle cx="26.2" cy="22" r="1.9" fill="var(--color-text)"/>
      <circle cx="13.2" cy="21.4" r=".5" fill="var(--color-paper-3)"/>
      <circle cx="25.6" cy="21.4" r=".5" fill="var(--color-paper-3)"/>
    </g>
    </g>
    <path d="m18.5 27.5 1.5 1.4 1.5-1.4M20 28.9v1.2m0 0-2.7 1m2.7-1 2.7 1" stroke="var(--color-paper-3)" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="m6.4 24.8-3.2-1m3.3 4-3.4.8m30.5-3.8 3.2-1m-3.3 4 3.4.8" stroke="var(--color-paper-3)" strokeWidth="1.1" strokeLinecap="round"/>
  </svg>;
}

/** Shared red brand badge: navbar and footer use the same SVG and gaze behaviour. */
export function BlotcatMark({placement}:{placement:'navbar'|'footer'}) {
  return <span data-brand-mark={placement} className={'rounded-md bg-accent flex items-center justify-center shrink-0 '+(placement==='navbar'?'w-9 h-9':'w-10 h-10')}><BlotcatLogo/></span>;
}
