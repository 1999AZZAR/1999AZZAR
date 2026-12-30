'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'gg-sponsored-manage';
const CHANGE_EVENT = 'gg-sponsored-manage-change';

function useManageMode(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const read = () => {
      try {
        setOn(localStorage.getItem(STORAGE_KEY) === '1');
      } catch {
        setOn(false);
      }
    };
    const applyHash = () => {
      const { hash, pathname, search } = window.location;
      if (hash !== '#manage-on' && hash !== '#manage-off') return;
      try {
        if (hash === '#manage-on') localStorage.setItem(STORAGE_KEY, '1');
        else localStorage.removeItem(STORAGE_KEY);
      } catch {}
      history.replaceState(null, '', pathname + search);
      window.dispatchEvent(new Event(CHANGE_EVENT));
    };
    window.addEventListener(CHANGE_EVENT, read);
    applyHash();
    read();
    window.addEventListener('hashchange', applyHash);
    window.addEventListener('storage', read);
    return () => {
      window.removeEventListener('hashchange', applyHash);
      window.removeEventListener(CHANGE_EVENT, read);
      window.removeEventListener('storage', read);
    };
  }, []);

  const set = (value: boolean) => {
    try {
      if (value) localStorage.setItem(STORAGE_KEY, '1');
      else localStorage.removeItem(STORAGE_KEY);
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };

  return [on, set];
}

const pill =
  'mono-meta text-[0.6rem] px-3 py-1.5 rounded-md border border-border hover:border-accent hover:text-accent transition-colors';

export function SponsoredManageBar({ hubBase, slug }: { hubBase: string; slug?: string }) {
  const [on, setOn] = useManageMode();
  if (!on) return null;

  const hub = `${hubBase}/sponsored`;
  return (
    <div className="flex flex-wrap items-center gap-2 p-3 rounded-lg border border-dashed border-accent/50 bg-paper/60">
      <span className="mono-meta text-[0.55rem] text-accent mr-1">Manage</span>
      {slug ? (
        <a href={`${hub}?edit=${encodeURIComponent(slug)}`} target="_blank" rel="noopener noreferrer" className={pill}>
          Edit in hub ↗
        </a>
      ) : (
        <a href={`${hub}?new=1`} target="_blank" rel="noopener noreferrer" className={pill}>
          + New in hub ↗
        </a>
      )}
      <a href={hub} target="_blank" rel="noopener noreferrer" className={pill}>
        All placements ↗
      </a>
      <button type="button" onClick={() => setOn(false)} className={`${pill} ml-auto`}>
        Hide
      </button>
    </div>
  );
}

export function SponsoredManageEdit({ hubBase, slug }: { hubBase: string; slug: string }) {
  const [on] = useManageMode();
  if (!on) return null;
  return (
    <a
      href={`${hubBase}/sponsored?edit=${encodeURIComponent(slug)}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`${pill} absolute bottom-4 right-4 bg-paper`}
    >
      Edit ↗
    </a>
  );
}

export function PublicationsManageBar({ hubBase }: { hubBase: string }) {
  const [on, setOn] = useManageMode();
  if (!on) return null;

  const hub = `${hubBase}/publications`;
  return (
    <div className="flex flex-wrap items-center gap-2 p-3 rounded-lg border border-dashed border-accent/50 bg-paper/60">
      <span className="mono-meta text-[0.55rem] text-accent mr-1">Manage</span>
      <a href={`${hub}?new=1`} target="_blank" rel="noopener noreferrer" className={pill}>
        + New in hub ↗
      </a>
      <a href={hub} target="_blank" rel="noopener noreferrer" className={pill}>
        All publications ↗
      </a>
      <button type="button" onClick={() => setOn(false)} className={`${pill} ml-auto`}>
        Hide
      </button>
    </div>
  );
}

export function PublicationManageEdit({ hubBase, id }: { hubBase: string; id: number }) {
  const [on] = useManageMode();
  if (!on) return null;
  return (
    <a href={`${hubBase}/publications?edit=${id}`} target="_blank" rel="noopener noreferrer" className={pill}>
      Edit ↗
    </a>
  );
}
