import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Menu, LocateFixed, MapPin, Star, X, ArrowUpRight, Loader2 } from 'lucide-react';
import { BottomNav } from './BottomNav';
import { openCatalogItem } from './CatalogCard';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { CATALOG, CATEGORY_LIST, Category, CatalogItem, formatPrice, getCity } from '../data/catalog';
import { getRegion } from '../data/regions';

interface AroundMePageProps {
  language: 'fr' | 'en' | 'ar';
  onBack: () => void;
  onNavigate: (page: string, data?: any) => void;
  onOpenMenu: () => void;
  /** Ouverture centrée sur une région (depuis un mini-site régional) */
  initialRegionId?: string | null;
}

const COLORS: Record<Category, string> = {
  'Activités à découvrir': '#0F9D58',
  'Festivals & événements': '#D81B60',
  'Hébergements': '#1E63D6',
  'Restauration': '#FF8C00',
  'Locations de véhicules': '#6D3FD1',
  'Facilitateurs de voyages': '#00838F',
};

const SHORT: Record<Category, string> = {
  'Activités à découvrir': 'À voir',
  'Festivals & événements': 'Festivals',
  'Hébergements': 'Hébergements',
  'Restauration': 'Restaurants & maquis',
  'Locations de véhicules': 'Véhicules',
  'Facilitateurs de voyages': 'Guides & agences',
};

type LatLng = [number, number];

/** Position d'une adresse : centre de sa ville + petit décalage stable (position indicative). */
function positionOf(item: CatalogItem): LatLng | null {
  const city = getCity(item.city);
  if (!city) return null;
  let h = 0;
  for (const ch of item.id + item.name) h = (h * 31 + ch.charCodeAt(0)) | 0;
  const spread = item.city === 'Abidjan' ? 0.07 : 0.025;
  const a = ((h & 0xffff) / 0xffff) * Math.PI * 2;
  const r = (((h >>> 16) & 0x7fff) / 0x7fff) * spread;
  return [city.lat + Math.sin(a) * r, city.lng + Math.cos(a) * r];
}

function distanceKm([la1, lo1]: LatLng, [la2, lo2]: LatLng) {
  const R = 6371, d = Math.PI / 180;
  const x = Math.sin(((la2 - la1) * d) / 2) ** 2 + Math.cos(la1 * d) * Math.cos(la2 * d) * Math.sin(((lo2 - lo1) * d) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

const fmtKm = (km: number) => (km < 1 ? `${Math.round(km * 1000)} m` : km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`);

const icons = new Map<string, L.DivIcon>();
function pin(color: string, active: boolean) {
  const key = color + active;
  if (!icons.has(key)) {
    const s = active ? 22 : 16;
    icons.set(key, L.divIcon({
      className: '',
      iconSize: [s, s],
      iconAnchor: [s / 2, s / 2],
      html: `<span style="display:block;width:${s}px;height:${s}px;border-radius:9999px;background:${color};border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></span>`,
    }));
  }
  return icons.get(key)!;
}
const meIcon = L.divIcon({
  className: '',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  html: '<span style="display:block;width:18px;height:18px;border-radius:9999px;background:#1E63D6;border:3px solid #fff;box-shadow:0 0 0 6px rgba(30,99,214,.25)"></span>',
});

interface Placed { item: CatalogItem; pos: LatLng }

/** Carte Leaflet pilotée directement (react-leaflet 5 exige React 19). */
function LeafletMap({ start, points, selectedId, me, flyTarget, onSelect }: {
  start: { center: LatLng; zoom: number };
  points: Placed[];
  selectedId: string | null;
  me: LatLng | null;
  flyTarget: { center: LatLng; zoom: number } | null;
  onSelect: (item: CatalogItem) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const meLayer = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, { center: start.center, zoom: start.zoom, minZoom: 5, zoomControl: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(m);
    L.control.zoom({ position: 'bottomright' }).addTo(m);
    layer.current = L.layerGroup().addTo(m);
    meLayer.current = L.layerGroup().addTo(m);
    map.current = m;
    const t = window.setTimeout(() => m.invalidateSize(), 150);
    return () => { window.clearTimeout(t); m.remove(); map.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const g = layer.current;
    if (!g) return;
    g.clearLayers();
    for (const p of points) {
      L.marker(p.pos, { icon: pin(COLORS[p.item.category], p.item.id === selectedId), title: p.item.name, zIndexOffset: p.item.id === selectedId ? 1000 : 0 })
        .on('click', () => onSelectRef.current(p.item))
        .addTo(g);
    }
  }, [points, selectedId]);

  useEffect(() => {
    const g = meLayer.current;
    if (!g) return;
    g.clearLayers();
    if (me) {
      L.circle(me, { radius: 1500, color: '#1E63D6', weight: 1, fillOpacity: 0.08 }).addTo(g);
      L.marker(me, { icon: meIcon, title: 'Vous êtes ici' }).addTo(g);
    }
  }, [me]);

  useEffect(() => {
    if (flyTarget && map.current) map.current.flyTo(flyTarget.center, flyTarget.zoom, { duration: 0.8 });
  }, [flyTarget]);

  return <div ref={el} className="absolute inset-0 z-0" />;
}

const COUNTRY: { center: LatLng; zoom: number } = { center: [7.55, -5.55], zoom: 6 };

export function AroundMePage({ language, onBack, onNavigate, onOpenMenu, initialRegionId }: AroundMePageProps) {
  const region = initialRegionId ? getRegion(initialRegionId) : undefined;
  const start = region ? { center: [region.lat, region.lng] as LatLng, zoom: 9 } : COUNTRY;

  const [category, setCategory] = useState<Category | null>(null);
  const [selected, setSelected] = useState<CatalogItem | null>(null);
  const [me, setMe] = useState<LatLng | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [flyTarget, setFlyTarget] = useState<{ center: LatLng; zoom: number } | null>(null);

  const placed = useMemo(
    () => CATALOG.map(item => ({ item, pos: positionOf(item) })).filter((p): p is Placed => !!p.pos),
    [],
  );
  const visible = useMemo(() => placed.filter(p => !category || p.item.category === category), [placed, category]);

  // Référence pour les distances : ma position, sinon le centre de la région, sinon Abidjan
  const origin: LatLng = me ?? (region ? [region.lat, region.lng] : [5.36, -4.008]);
  const nearest = [...visible]
    .map(p => ({ ...p, km: distanceKm(origin, p.pos) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, 12);

  const locate = () => {
    if (!navigator.geolocation) {
      setGeoError('La géolocalisation n’est pas disponible sur cet appareil.');
      return;
    }
    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const p: LatLng = [coords.latitude, coords.longitude];
        setMe(p);
        setFlyTarget({ center: p, zoom: 12 });
        setLocating(false);
      },
      () => {
        setGeoError('Position refusée ou introuvable. Les distances sont calculées depuis ' + (region ? region.chefLieu : 'Abidjan') + '.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const focus = (p: Placed) => {
    setSelected(p.item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setFlyTarget({ center: p.pos, zoom: Math.max(13, flyTarget?.zoom ?? 0) });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF6EB] pb-24">
      {/* En-tête */}
      <div className="bg-[#FF8C00] px-5 pb-3 pt-4 text-white">
        <div className="flex items-center justify-between gap-3">
          <button onClick={onBack} aria-label="Retour" className="grid size-10 place-items-center rounded-full bg-white/20 hover:bg-white/30">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0 text-center">
            <h1 className="text-lg leading-tight">Carte interactive</h1>
            <p className="truncate text-xs text-white/85">{region ? region.name : 'Les acteurs du tourisme près de vous'}</p>
          </div>
          <button onClick={onOpenMenu} aria-label="Menu" className="grid size-10 place-items-center rounded-full bg-white/20 hover:bg-white/30">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Filtres */}
      <div className="scrollbar-hide edge-fade flex gap-2 overflow-x-auto bg-white px-5 py-2.5 shadow-sm">
        <button
          onClick={() => setCategory(null)}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm ${!category ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700'}`}
        >
          Tout · {placed.length}
        </button>
        {CATEGORY_LIST.map(c => (
          <button
            key={c}
            onClick={() => { setCategory(category === c ? null : c); setSelected(null); }}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm ${category === c ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700'}`}
          >
            <span className="size-2.5 rounded-full" style={{ background: COLORS[c] }} /> {SHORT[c]}
          </button>
        ))}
      </div>

      {/* Carte */}
      <div className="relative h-[52vh] min-h-80">
        <LeafletMap start={start} points={visible} selectedId={selected?.id ?? null} me={me} flyTarget={flyTarget} onSelect={setSelected} />

        <button
          onClick={locate}
          className="absolute right-3 top-3 z-[400] inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-sm font-medium text-gray-900 shadow-lg active:scale-95"
        >
          {locating ? <Loader2 className="h-4 w-4 animate-spin text-[#FF8C00]" /> : <LocateFixed className="h-4 w-4 text-[#FF8C00]" />}
          Autour de moi
        </button>
        <button
          onClick={() => setFlyTarget({ ...COUNTRY })}
          className="absolute left-3 top-3 z-[400] rounded-full bg-white/95 px-3 py-2 text-xs text-gray-700 shadow"
        >
          Tout le pays
        </button>

        {/* Fiche de l'acteur sélectionné */}
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute inset-x-3 bottom-3 z-[400] flex gap-3 rounded-2xl bg-white p-3 shadow-2xl"
            >
              <ImageWithFallback src={selected.image} alt={selected.name} className="h-20 w-20 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1 pr-6">
                <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: COLORS[selected.category] }}>{selected.subCategory}</p>
                <h3 className="truncate text-gray-900">{selected.name}</h3>
                <p className="flex items-center gap-1 truncate text-xs text-gray-500">
                  <MapPin className="h-3 w-3 shrink-0" /> {selected.address}
                  {(() => { const p = positionOf(selected); return p ? ` · ${fmtKm(distanceKm(origin, p))}` : ''; })()}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs text-gray-700">
                    <Star className="h-3 w-3 fill-[#FF8C00] text-[#FF8C00]" /> {selected.rating.toFixed(1)} · {formatPrice(selected)}
                  </span>
                  <button
                    onClick={() => openCatalogItem(onNavigate, selected, 'around-me')}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#FF8C00] px-3 py-1.5 text-xs text-white active:scale-95"
                  >
                    Voir la fiche <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <button onClick={() => setSelected(null)} aria-label="Fermer" className="absolute right-2 top-2 rounded-full bg-gray-100 p-1">
                <X className="h-4 w-4 text-gray-600" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Les plus proches */}
      <div className="px-5 pt-4">
        {geoError && <p className="mb-2 rounded-xl bg-orange-50 px-3 py-2 text-xs text-[#C25E00]">{geoError}</p>}
        <h2 className="text-lg text-gray-900">{me ? 'Les plus proches de vous' : `Les plus proches de ${region ? region.chefLieu : 'Abidjan'}`}</h2>
        <p className="mb-3 text-xs text-gray-500">Positions indicatives, au niveau de la ville.</p>
        <div className="space-y-2">
          {nearest.map(p => (
            <button key={p.item.id} onClick={() => focus(p)} className="flex w-full items-center gap-3 rounded-2xl bg-white p-2.5 text-left ring-1 ring-orange-100 hover:bg-orange-50">
              <ImageWithFallback src={p.item.image} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-gray-900">{p.item.name}</span>
                <span className="flex items-center gap-1.5 text-xs text-gray-500">
                  <span className="size-2 rounded-full" style={{ background: COLORS[p.item.category] }} /> {p.item.subCategory} · {p.item.city}
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-orange-50 px-2 py-0.5 text-xs font-medium text-[#C25E00]">{fmtKm(p.km)}</span>
            </button>
          ))}
        </div>
      </div>

      <BottomNav active="home" onNavigate={onNavigate} language={language} />
    </div>
  );
}
