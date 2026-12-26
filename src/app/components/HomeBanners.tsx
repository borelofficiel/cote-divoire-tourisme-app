import { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode, useEffect, useRef } from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { THEMES, Theme } from '../data/themes';
import { REGIONS, Region, citiesInRegion, itemsInRegion, regionCover } from '../data/regions';
import { photo } from '../data/photos';

/**
 * Bandeau qui défile tout seul ET à la main (doigt, molette, glisser à la souris).
 * Le contenu est doublé : quand on dépasse une moitié, on recale sans à-coup pour boucler à l'infini.
 * L'auto-défilement se met en pause au survol ou dès qu'on le touche, puis reprend après 2,5 s.
 */
function Marquee({ children, duration }: { children: ReactNode; duration: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const half = useRef<HTMLDivElement>(null);
  const hover = useRef(false);
  const pausedUntil = useRef(0);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);

  const pause = (ms = 2500) => { pausedUntil.current = performance.now() + ms; };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = performance.now();
    let pos = el.scrollLeft;

    const tick = (t: number) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      const w = half.current?.offsetWidth ?? 0;
      const userActive = hover.current || drag.current || t < pausedUntil.current;
      if (w) {
        // boucle infinie dans les deux sens
        if (el.scrollLeft >= w) el.scrollLeft -= w;
        else if (el.scrollLeft <= 0 && userActive) el.scrollLeft += w;
      }
      if (!reduce && w && !userActive) {
        pos += (w / duration) * dt;
        if (pos >= w) pos -= w;
        el.scrollLeft = pos;
      } else {
        pos = el.scrollLeft;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [duration]);

  // Glisser à la souris (le doigt utilise le défilement natif)
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !ref.current) return;
    drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !ref.current) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) d.moved = true;
    ref.current.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    if (drag.current?.moved) justDragged.current = true;
    drag.current = null;
    pause();
  };
  // Un glisser ne doit pas ouvrir la carte sous le curseur
  const onClickCapture = (e: ReactMouseEvent) => {
    if (justDragged.current) {
      e.preventDefault();
      e.stopPropagation();
      justDragged.current = false;
    }
  };

  return (
    <div
      ref={ref}
      className="marquee scrollbar-hide -mx-6 cursor-grab select-none overflow-x-auto active:cursor-grabbing"
      onPointerEnter={e => { if (e.pointerType === 'mouse') hover.current = true; }}
      onPointerLeave={() => { hover.current = false; if (drag.current) endDrag(); pause(800); }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onTouchStart={() => pause()}
      onTouchMove={() => pause()}
      onTouchEnd={() => pause()}
      onWheel={() => pause()}
      onClickCapture={onClickCapture}
      onDragStart={e => e.preventDefault()}
    >
      <div className="flex w-max pl-6">
        <div ref={half} className="flex gap-3 pr-3">{children}</div>
        <div className="flex gap-3 pr-3" aria-hidden="true">{children}</div>
      </div>
    </div>
  );
}

function SectionTitle({ kicker, title, action, onAction }: { kicker: string; title: string; action?: string; onAction?: () => void }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E07000]">{kicker}</p>
        <h2 className="text-2xl leading-tight text-gray-800">{title}</h2>
      </div>
      {action && <button onClick={onAction} className="shrink-0 text-sm text-[#FF8C00]">{action}</button>}
    </div>
  );
}

/* ---------- Bandeau des thématiques ---------- */

export function ThemesBanner({ onNavigate }: { onNavigate: (page: string, data?: any) => void }) {
  const open = (t: Theme) => (t.target.page === 'explore' ? onNavigate('explore', t.target.filters) : onNavigate(t.target.page, t.target.data));

  return (
    <section>
      <SectionTitle kicker="14 thématiques" title="Que voulez-vous vivre ?" />
      <Marquee duration={70}>
        {THEMES.map(t => (
          <button
            key={t.theme}
            onClick={() => open(t)}
            className="group relative h-52 w-60 shrink-0 overflow-hidden rounded-2xl text-left text-white shadow-md"
          >
            <img src={photo(t.img, 500)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
            <span className="absolute left-3 top-3 rounded-full bg-[#FF8C00] px-2.5 py-1 text-[11px] font-semibold">{t.theme}</span>
            <div className="absolute inset-x-0 bottom-0 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-white/75">{t.activity}</p>
              <p className="mt-0.5 text-base leading-snug">{t.offer}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-xs text-white/85">Découvrir <ArrowUpRight className="h-3.5 w-3.5" /></p>
            </div>
          </button>
        ))}
      </Marquee>
      <p className="mt-2 text-xs text-gray-500">Exemples d’offres à construire avec les opérateurs touristiques locaux.</p>
    </section>
  );
}

/* ---------- Bandeau des régions ---------- */

function RegionCard({ region, onOpen }: { region: Region; onOpen: () => void }) {
  const cover = regionCover(region);
  const cities = citiesInRegion(region).length;
  const items = itemsInRegion(region).length;
  return (
    <button onClick={onOpen} className="group relative h-36 w-44 shrink-0 overflow-hidden rounded-2xl text-left shadow-md">
      {cover ? (
        <>
          <img src={cover} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#7A3300]/90 via-[#FF8C00]/20 to-transparent" />
        </>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#FF8C00] to-[#C25E00]">
          <MapPin className="absolute -right-3 -top-3 h-20 w-20 text-white/15" />
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 p-3 text-white">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-white/80">
          {region.kind === 'district-autonome' ? 'District autonome' : `District ${region.district}`}
        </p>
        <p className="text-base leading-tight">{region.kind === 'district-autonome' ? region.chefLieu : region.name}</p>
        <p className="mt-0.5 text-[11px] text-white/85">
          {items > 0 ? `${items} adresses · ${cities} ville${cities > 1 ? 's' : ''}` : `Chef-lieu : ${region.chefLieu}`}
        </p>
      </div>
    </button>
  );
}

export function RegionsBanner({ onNavigate }: { onNavigate: (page: string, data?: any) => void }) {
  return (
    <section>
      <SectionTitle kicker="31 régions + 2 districts" title="La Côte d’Ivoire, région par région" action="Voir les 33" onAction={() => onNavigate('regions')} />
      <Marquee duration={110}>
        {REGIONS.map(r => (
          <RegionCard key={r.id} region={r} onOpen={() => onNavigate('region', { regionId: r.id })} />
        ))}
      </Marquee>
    </section>
  );
}

