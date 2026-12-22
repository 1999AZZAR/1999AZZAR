'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';

function Cat({ size = 30 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <path d="M7 21 5 7l12 6a22 22 0 0 1 7 0l11-6-2 14c3 10-4 15-13 15S4 31 7 21Z" fill="var(--color-text)" stroke="var(--color-paper-3)" strokeWidth="1.4" strokeLinejoin="round"/>
    <path d="m8 11 6 5-5 1Zm24 0-6 5 5 1Z" fill="var(--color-accent-2)"/>
    <path d="M14 23h.1M26 23h.1" stroke="var(--color-paper-3)" strokeWidth="3.6" strokeLinecap="round"/>
    <path d="m18 27 2 1.5 2-1.5M20 28.5v2m0 0-3 1m3-1 3 1" stroke="var(--color-paper-3)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M5 25 2 24m3 4-3 1m33-4 3-1m-3 4 3 1" stroke="var(--color-text)" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>;
}

export default function BlotcatCompanion() {
  const pathname = usePathname();
  const { language } = useLanguage();
  const [eligible, setEligible] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const mascot = useRef<HTMLDivElement>(null);
  const activeRoute = ['/', '/projects', '/porto'].includes(pathname);
  const id = language === 'id';

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const sync = () => setEligible(media.matches);
    sync();
    media.addEventListener('change', sync);
    try { setEnabled(localStorage.getItem('blotcat-companion') !== 'off'); } catch {}
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!eligible || !enabled || !activeRoute) return;
    const node = mascot.current;
    if (!node) return;
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0, last = 0;
    let initialized = false;
    const animate = (time: number) => {
      frame = 0;
      const amount = 1 - Math.exp(-Math.min(40, last ? time - last : 16) / 95);
      last = time;
      x += (tx - x) * amount; y += (ty - y) * amount;
      const moving = Math.abs(tx - x) + Math.abs(ty - y) > .7;
      if (!moving) { x = tx; y = ty; }
      node.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (moving) frame = requestAnimationFrame(animate);
      else last = 0;
    };
    const hide = () => {
      node.style.opacity = '0';
      if (frame) cancelAnimationFrame(frame);
      frame = 0; last = 0; initialized = false;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || document.hidden) { hide(); return; }
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) { hide(); return; }
      tx = Math.max(4, Math.min(window.innerWidth - 42, event.clientX + 18));
      ty = Math.max(4, Math.min(window.innerHeight - 42, event.clientY + 18));
      node.dataset.hover = target?.closest('a, button') ? 'yes' : 'no';
      if (!initialized) { x = tx; y = ty; initialized = true; }
      node.style.opacity = '1';
      if (!frame) frame = requestAnimationFrame(animate);
    };
    const leave = (event: PointerEvent) => { if (!event.relatedTarget) hide(); };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerout', leave, { passive: true });
    window.addEventListener('blur', hide);
    document.addEventListener('visibilitychange', hide);
    return () => {
      hide();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerout', leave);
      window.removeEventListener('blur', hide);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [eligible, enabled, activeRoute]);

  if (!eligible || !activeRoute) return null;
  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try { localStorage.setItem('blotcat-companion', next ? 'on' : 'off'); } catch {}
  };
  return <>
    <button type="button" className="blotcat-toggle" aria-label={id ? 'Pendamping Blotcat' : 'Blotcat companion'} aria-pressed={enabled} title={id ? 'Aktifkan/nonaktifkan Blotcat' : 'Toggle Blotcat'} onClick={toggle}>
      <Cat size={18}/><span className="font-mono text-[0.55rem]">{enabled ? 'ON' : 'OFF'}</span>
    </button>
    {enabled && <div ref={mascot} className="blotcat-follower" aria-hidden="true" data-hover="no"><span><Cat size={32}/></span></div>}
  </>;
}
