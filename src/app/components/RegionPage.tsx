import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Menu, MapPin, Map as MapIcon, Building2, Landmark, ChevronRight } from 'lucide-react';
import { BottomNav } from './BottomNav';
import { BrandSignature } from './BrandLogo';
import { CatalogCard, openCatalogItem } from './CatalogCard';
import { CATEGORY_LIST, Category } from '../data/catalog';
import { REGIONS, Region, citiesInRegion, getRegion, itemsInRegion, regionCover } from '../data/regions';

interface Nav {
  onBack: () => void;
  onNavigate: (page: string, data?: any) => void;
  onOpenMenu: () => void;
  language: 'fr' | 'en' | 'ar';
}

const SHORT: Record<Category, string> = {
  'Activités à découvrir': 'À voir',
  'Festivals & événements': 'Festivals',
  'Hébergements': 'Hébergements',
  'Restauration': 'Restaurants & maquis',
  'Locations de véhicules': 'Véhicules',
  'Facilitateurs de voyages': 'Guides & agences',
};

const chip = (active: boolean) =>
  `shrink-0 rounded-full px-3.5 py-1.5 text-sm transition-colors ${
    active ? 'bg-[#FF8C00] text-white shadow-sm' : 'bg-white text-gray-700 ring-1 ring-orange-200 hover:bg-orange-50'
  }`;

function Header({ title, onBack, onOpenMenu }: { title: string; onBack: () => void; onOpenMenu: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <button onClick={onBack} aria-label="Retour" className="grid size-10 place-items-center rounded-full bg-white/20 text-white hover:bg-white/30">
        <ArrowLeft className="h-5 w-5" />
      </button>
      <h1 className="truncate text-lg text-white">{title}</h1>
      <button onClick={onOpenMenu} aria-label="Menu" className="grid size-10 place-items-center rounded-full bg-white/20 text-white hover:bg-white/30">
        <Menu className="h-5 w-5" />
      </button>
    </div>
  );
}

/* ---------- Liste des 33 régions ---------- */

export function RegionsPage({ onBack, onNavigate, onOpenMenu, language }: Nav) {
  const groups = useMemo(() => {
    const map = new Map<string, Region[]>();
    for (const r of REGIONS) {
      const key = r.kind === 'district-autonome' ? 'Districts autonomes' : `District ${r.district}`;
      map.set(key, [...(map.get(key) ?? []), r]);
    }
    return [...map.entries()];
  }, []);

  return (
    <div className="min-h-screen bg-[#FFF6EB] pb-24">
      <div className="bg-[#FF8C00] px-5 pb-6 pt-4">
        <Header title="Les régions" onBack={onBack} onOpenMenu={onOpenMenu} />
        <p className="mt-4 text-2xl leading-tight text-white">31 régions et 2 districts autonomes</p>
        <p className="mt-1 text-sm text-white/85">Chaque région a son mini-site, alimenté par la même base de données nationale.</p>
      </div>

      <div className="space-y-6 px-5 py-5">
        {groups.map(([group, regions]) => (
          <section key={group}>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#C25E00]">{group}</h2>
            <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-orange-100">
              {regions.map((r, i) => {
                const n = itemsInRegion(r).length;
                return (
                  <button
                    key={r.id}
                    onClick={() => onNavigate('region', { regionId: r.id })}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-orange-50 ${i ? 'border-t border-orange-50' : ''}`}
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-orange-100 text-[#C25E00]">
                      {r.kind === 'district-autonome' ? <Landmark className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-gray-900">{r.kind === 'district-autonome' ? r.chefLieu : r.name}</span>
                      <span className="block text-xs text-gray-500">Chef-lieu : {r.chefLieu}</span>
                    </span>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${n ? 'bg-[#FF8C00] text-white' : 'bg-gray-100 text-gray-500'}`}>
                      {n ? `${n} adresses` : 'Bientôt'}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-gray-400" />
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <BrandSignature />
      <BottomNav active="home" onNavigate={onNavigate} language={language} />
    </div>
  );
}

/* ---------- Mini-site d'une région ---------- */

export function RegionPage({ regionId, onBack, onNavigate, onOpenMenu, language }: Nav & { regionId: string }) {
  const region = getRegion(regionId) ?? REGIONS[0];
  const cities = citiesInRegion(region);
  const items = useMemo(() => itemsInRegion(region), [region]);
  const cover = regionCover(region);
  const [category, setCategory] = useState<Category | null>(null);
  const [city, setCity] = useState<string | null>(null);

  const categories = CATEGORY_LIST.filter(c => items.some(i => i.category === c));
  const shown = items.filter(i => (!category || i.category === category) && (!city || i.city === city));
  const title = region.kind === 'district-autonome' ? region.name : `Région du ${region.name}`;

  return (
    <div className="min-h-screen bg-[#FFF6EB] pb-24">
      {/* Hero */}
      <div className="relative overflow-hidden px-5 pb-6 pt-4">
        {cover ? (
          <>
            <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#7A3300]/60 via-[#C25E00]/50 to-[#FF8C00]/95" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#FF8C00] to-[#C25E00]" />
        )}
        <div className="relative">
          <Header title="Mini-site régional" onBack={onBack} onOpenMenu={onOpenMenu} />
          <p className="mt-10 text-xs font-semibold uppercase tracking-[0.12em] text-white/85">
            {region.kind === 'district-autonome' ? 'District autonome' : `District ${region.district}`}
          </p>
          <h2 className="text-3xl leading-tight text-white">{title}</h2>
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-white">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1"><Building2 className="h-3.5 w-3.5" /> Chef-lieu : {region.chefLieu}</span>
            <span className="rounded-full bg-white/20 px-2.5 py-1">{items.length} adresses</span>
            <span className="rounded-full bg-white/20 px-2.5 py-1">{cities.length} ville{cities.length > 1 ? 's' : ''} référencée{cities.length > 1 ? 's' : ''}</span>
          </div>
          <button
            onClick={() => onNavigate('around-me', { regionId: region.id })}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-medium text-[#C25E00] shadow-md active:scale-95"
          >
            <MapIcon className="h-4 w-4" /> Voir la carte de la région
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mx-5 mt-5 rounded-2xl bg-white p-5 text-center ring-1 ring-orange-100">
          <MapPin className="mx-auto mb-2 h-8 w-8 text-[#FF8C00]" />
          <p className="text-gray-900">Contenus en cours de référencement</p>
          <p className="mt-1 text-sm text-gray-600">
            Les acteurs touristiques de la région ({region.chefLieu} et alentours) seront ajoutés par la direction régionale dans la base nationale.
          </p>
          <button onClick={() => onNavigate('regions')} className="mt-4 rounded-xl bg-[#FF8C00] px-4 py-2 text-sm text-white">Voir les autres régions</button>
        </div>
      ) : (
        <>
          {/* Villes de la région */}
          {cities.length > 0 && (
            <section className="px-5 pt-5">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#C25E00]">Destinations</h3>
              <div className="scrollbar-hide edge-fade -mx-5 flex gap-3 overflow-x-auto px-5 pb-1">
                {cities.map(c => (
                  <button key={c.name} onClick={() => onNavigate('destinations', { city: c.name })} className="relative h-28 w-40 shrink-0 overflow-hidden rounded-2xl text-left text-white shadow">
                    <img src={c.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-2.5">
                      <p className="leading-tight">{c.name}</p>
                      <p className="line-clamp-1 text-[11px] text-white/85">{c.tagline}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Filtres */}
          <div className="sticky top-0 z-20 mt-4 bg-[#FFF6EB]/95 py-2 backdrop-blur">
            <div className="scrollbar-hide edge-fade flex gap-2 overflow-x-auto px-5">
              <button className={chip(!category)} onClick={() => setCategory(null)}>Tout</button>
              {categories.map(c => (
                <button key={c} className={chip(category === c)} onClick={() => setCategory(category === c ? null : c)}>{SHORT[c]}</button>
              ))}
            </div>
            {cities.length > 1 && (
              <div className="scrollbar-hide edge-fade mt-2 flex gap-2 overflow-x-auto px-5">
                <button className={chip(!city)} onClick={() => setCity(null)}>Toutes les villes</button>
                {cities.map(c => (
                  <button key={c.name} className={chip(city === c.name)} onClick={() => setCity(city === c.name ? null : c.name)}>{c.name}</button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 px-5 pt-2">
            <p className="text-sm text-gray-600">{shown.length} résultat{shown.length > 1 ? 's' : ''}</p>
            {shown.map((item, i) => (
              <motion.div key={item.id} layout>
                <CatalogCard item={item} index={i} showCity={cities.length > 1} onOpen={it => openCatalogItem(onNavigate, it, 'region')} />
              </motion.div>
            ))}
          </div>
        </>
      )}
      <BrandSignature />
      <BottomNav active="home" onNavigate={onNavigate} language={language} />
    </div>
  );
}
