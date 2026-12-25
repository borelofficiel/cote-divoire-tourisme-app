import { ReactNode } from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { THEMES, Theme } from '../data/themes';
import { REGIONS, Region, citiesInRegion, itemsInRegion, regionCover } from '../data/regions';
import { photo } from '../data/photos';

/** Bandeau qui défile tout seul ; le contenu est doublé pour une boucle sans à-coup. */
function Marquee({ children, duration }: { children: ReactNode; duration: number }) {
  return (
    <div className="marquee -mx-6" style={{ ['--marquee-duration' as string]: `${duration}s` }}>
      <div className="marquee-track">
        <div className="flex gap-3 pl-6 pr-3">{children}</div>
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

