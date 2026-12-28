import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft, Menu, Star, BadgeCheck, MapPin, Languages, Clock, Users, Award, X, Phone,
  MessageCircle, Share2, ChevronRight, SlidersHorizontal, Sparkles, type LucideIcon,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { BottomNav } from './BottomNav';
import { SearchBar } from './SearchBar';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Pro, ProKind, PROS, PRICE_UNIT, initials } from '../data/pros';
import { CITY_NAMES, normalize, Suggestion } from '../data/catalog';
import { PhotoKey, photo } from '../data/photos';

interface ProDirectoryProps {
  kind: ProKind;
  language: 'fr' | 'en' | 'ar';
  onBack: () => void;
  onNavigate: (page: string, data?: any) => void;
  onOpenMenu: () => void;
}

const COPY: Record<ProKind, {
  kicker: string; title: string; subtitle: string; cover: PhotoKey; noun: [string, string];
  placeholder: string; featured: string; cta: string; experience: string; tripsLabel: string;
}> = {
  guide: {
    kicker: 'Guides locaux', title: 'Trouver un guide',
    subtitle: 'Des passionnés qui connaissent chaque sentier, chaque marché et chaque histoire.',
    cover: 'danMaskDance', noun: ['guide', 'guides'], placeholder: 'Ville, spécialité, langue…',
    featured: 'Les guides les mieux notés', cta: 'Réserver ce guide', experience: 'ans sur le terrain', tripsLabel: 'voyageurs guidés',
  },
  planner: {
    kicker: 'Travel planners', title: 'Votre voyage, pensé pour vous',
    subtitle: 'Confiez vos envies : ils construisent l’itinéraire, réservent et vous accompagnent.',
    cover: 'assinieLagoon', noun: ['planner', 'planners'], placeholder: 'Style de voyage, ville, langue…',
    featured: 'Les planners recommandés', cta: 'Demander un devis', experience: 'ans d’expérience', tripsLabel: 'voyages conçus',
  },
  agency: {
    kicker: 'Agences de voyage', title: 'Agences de voyage',
    subtitle: 'Circuits, billets, hôtels et visas auprès d’agences installées en Côte d’Ivoire.',
    cover: 'plateauNight', noun: ['agence', 'agences'], placeholder: 'Agence, ville, service…',
    featured: 'Agences à la une', cta: 'Contacter l’agence', experience: 'ans d’activité', tripsLabel: 'clients servis',
  },
};

const ROLE: Record<ProKind, string> = { guide: 'Guide local', planner: 'Travel planner', agency: 'Agence de voyage' };

type Sort = 'relevance' | 'rating' | 'price' | 'experience';
const SORTS: { id: Sort; label: string }[] = [
  { id: 'relevance', label: 'Pertinence' },
  { id: 'rating', label: 'Mieux notés' },
  { id: 'price', label: 'Prix' },
  { id: 'experience', label: 'Expérience' },
];

const score = (p: Pro) => p.rating * Math.log10(p.reviews + 10) + (p.verified ? 0.6 : 0);
const fmt = (n: number) => n.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ');
const ISO: Record<string, string> = { Français: 'FR', Anglais: 'EN', Espagnol: 'ES', Allemand: 'DE', Arabe: 'AR' };
const short = (lang: string) => ISO[lang] ?? lang;

function priceText(p: Pro) {
  if (p.price === null) return { lead: 'Tarif', value: 'Sur devis', unit: '' };
  return { lead: 'À partir de', value: `${fmt(p.price)} FCFA`, unit: `/${PRICE_UNIT[p.kind]}` };
}

function matches(p: Pro, q: string) {
  const query = normalize(q);
  if (!query) return true;
  const hay = normalize([p.name, p.city, p.tagline, p.bio, ...p.languages, ...p.specialties].join(' '));
  return query.split(' ').every(w => hay.includes(w));
}

// Teintes chaudes pour les monogrammes (déterministes par nom)
const TINTS = [
  ['#FF8C00', '#C2410C'], ['#B45309', '#78350F'], ['#15803D', '#14532D'],
  ['#E11D48', '#9F1239'], ['#0F766E', '#134E4A'], ['#D97706', '#92400E'],
];
const tint = (name: string) => TINTS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];

export function ProAvatar({ pro, size = 56 }: { pro: Pro; size?: number }) {
  const [from, to] = tint(pro.name);
  const agency = pro.kind === 'agency';
  return (
    <div
      aria-hidden
      className={`relative grid shrink-0 place-items-center font-semibold text-white shadow-[0_6px_16px_-8px_rgba(120,50,0,0.6)] ring-[3px] ring-white ${agency ? 'rounded-2xl' : 'rounded-full'}`}
      style={{ width: size, height: size, fontSize: size * 0.34, background: `linear-gradient(140deg, ${from}, ${to})`, letterSpacing: '0.02em' }}
    >
      {initials(pro.name)}
      {pro.verified && (
        <span className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full bg-white">
          <BadgeCheck className="h-4 w-4 fill-[#FF8C00] text-white" />
        </span>
      )}
    </div>
  );
}

const chip = (active: boolean) =>
  `shrink-0 rounded-full px-3.5 py-1.5 text-sm transition-colors ${
    active ? 'bg-gray-900 text-white' : 'bg-white text-gray-700 ring-1 ring-orange-100 hover:bg-orange-50'
  }`;

function Stat({ icon: Icon, value, label }: { icon: LucideIcon; value: string; label: string }) {
  return (
    <div className="flex flex-1 flex-col items-center gap-1 rounded-2xl bg-[#FFF6EB] px-2 py-3 text-center">
      <Icon className="h-[18px] w-[18px] text-[#FF8C00]" strokeWidth={2.2} />
      <span className="text-[15px] font-semibold leading-none text-gray-900">{value}</span>
      <span className="text-[11px] leading-tight text-gray-500">{label}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Fiche détaillée (feuille du bas)
// ---------------------------------------------------------------------------
function ProSheet({ pro, onClose }: { pro: Pro; onClose: () => void }) {
  const copy = COPY[pro.kind];
  const price = priceText(pro);
  const digits = pro.phone.replace(/\D/g, '');
  const message = `Bonjour ${pro.name}, je vous ai trouvé sur l’application Côte d’Ivoire Tourisme et je souhaite organiser un séjour à ${pro.city}.`;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [onClose]);

  const share = async () => {
    const text = `${pro.name} — ${copy.kicker} à ${pro.city} (${pro.phone})`;
    try {
      if (navigator.share) await navigator.share({ title: pro.name, text });
      else await navigator.clipboard.writeText(text);
    } catch { /* partage annulé */ }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-[2px]"
      />
      <motion.div
        role="dialog" aria-modal="true" aria-label={pro.name}
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
        onDragEnd={(_, info) => { if (info.offset.y > 120 || info.velocity.y > 600) onClose(); }}
        className="fixed inset-x-0 bottom-0 z-[71] mx-auto flex max-h-[92vh] max-w-lg flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl"
      >
        <div className="relative h-44 shrink-0">
          <ImageWithFallback src={photo(pro.cover, 960)} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/20" />
          <span className="absolute left-1/2 top-2.5 h-1.5 w-10 -translate-x-1/2 rounded-full bg-white/80" />
          <button onClick={onClose} aria-label="Fermer" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-gray-900 shadow">
            <X className="h-[18px] w-[18px]" />
          </button>
        </div>

        <div className="-mt-10 flex-1 overflow-y-auto px-6 pb-36">
          <ProAvatar pro={pro} size={80} />
          <div className="mt-3 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-[22px] font-semibold leading-tight tracking-tight text-gray-900">{pro.name}</h2>
              <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                <MapPin className="h-3.5 w-3.5 text-[#FF8C00]" /> {pro.city} · {ROLE[pro.kind]}
              </p>
            </div>
            <button onClick={share} aria-label="Partager" className="grid h-10 w-10 shrink-0 place-items-center rounded-full ring-1 ring-orange-100 text-gray-700 hover:bg-orange-50">
              <Share2 className="h-[18px] w-[18px]" />
            </button>
          </div>

          {pro.verified && (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-[#C25E00]">
              <BadgeCheck className="h-3.5 w-3.5" /> Profil vérifié par Côte d’Ivoire Tourisme
            </p>
          )}

          <div className="mt-5 flex gap-2">
            <Stat icon={Star} value={pro.rating.toFixed(1)} label={`${pro.reviews} avis`} />
            <Stat icon={Award} value={`${pro.years} ans`} label={copy.experience.replace(/^ans /, '')} />
            <Stat icon={Users} value={fmt(pro.trips)} label={copy.tripsLabel} />
            <Stat icon={Clock} value={pro.response.replace('moins d’', '< ')} label="pour répondre" />
          </div>

          <section className="mt-6">
            <h3 className="text-xs font-medium uppercase tracking-[0.12em] text-gray-400">À propos</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-gray-700">{pro.bio}</p>
          </section>

          <section className="mt-6">
            <h3 className="text-xs font-medium uppercase tracking-[0.12em] text-gray-400">Spécialités</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {pro.specialties.map(s => (
                <span key={s} className="rounded-full bg-orange-50 px-3 py-1.5 text-sm text-[#C25E00]">{s}</span>
              ))}
            </div>
          </section>

          <section className="mt-6">
            <h3 className="text-xs font-medium uppercase tracking-[0.12em] text-gray-400">Langues parlées</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {pro.languages.map(l => (
                <span key={l} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-gray-700 ring-1 ring-gray-200">
                  <Languages className="h-3.5 w-3.5 text-gray-400" /> {l}
                </span>
              ))}
            </div>
          </section>

          <p className="mt-6 text-xs leading-relaxed text-gray-400">
            Profil d’exemple en cours de référencement : les coordonnées et tarifs seront confirmés avec le professionnel.
          </p>
        </div>

        {/* Barre d'action */}
        <div className="absolute inset-x-0 bottom-0 border-t border-orange-100 bg-white/95 px-5 pb-5 pt-3 backdrop-blur">
          <div className="mb-3 flex items-baseline justify-between">
            <span className="text-xs text-gray-500">{price.lead}</span>
            <span className="text-lg font-semibold text-gray-900">
              {price.value}<span className="text-sm font-normal text-gray-500">{price.unit}</span>
            </span>
          </div>
          <div className="flex gap-2">
            <a
              href={`tel:+${digits}`}
              aria-label={`Appeler ${pro.name}`}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-gray-800 ring-1 ring-gray-200 hover:bg-gray-50"
            >
              <Phone className="h-5 w-5" />
            </a>
            <a
              href={`https://wa.me/${digits}?text=${encodeURIComponent(message)}`}
              target="_blank" rel="noreferrer"
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#FF8C00] font-medium text-white shadow-[0_10px_24px_-12px_rgba(255,140,0,0.9)] transition-transform active:scale-[0.98]"
            >
              <MessageCircle className="h-5 w-5" /> {copy.cta}
            </a>
          </div>
        </div>
      </motion.div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Cartes
// ---------------------------------------------------------------------------
function FeaturedCard({ pro, onOpen }: { pro: Pro; onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="group relative h-64 w-52 shrink-0 snap-start overflow-hidden rounded-[26px] text-left shadow-[0_16px_32px_-18px_rgba(120,50,0,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
    >
      <ImageWithFallback src={photo(pro.cover, 500)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-xs font-semibold text-gray-900">
        <Star className="h-3 w-3 fill-[#FF8C00] text-[#FF8C00]" /> {pro.rating.toFixed(1)}
      </span>
      <div className="absolute inset-x-0 bottom-0 p-4 text-white">
        <ProAvatar pro={pro} size={44} />
        <p className="mt-2 line-clamp-1 text-[17px] font-semibold leading-tight">{pro.name}</p>
        <p className="mt-0.5 line-clamp-2 text-xs text-white/80">{pro.tagline}</p>
        <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-white/70"><MapPin className="h-3 w-3" /> {pro.city}</p>
      </div>
    </button>
  );
}

function ProCard({ pro, index, onOpen }: { pro: Pro; index: number; onOpen: () => void }) {
  const price = priceText(pro);
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 8) * 0.04, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="group w-full rounded-[24px] bg-white p-4 text-left shadow-[0_1px_2px_rgba(120,50,0,0.06),0_10px_28px_-16px_rgba(120,50,0,0.35)] ring-1 ring-orange-100/80 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_2px_4px_rgba(120,50,0,0.06),0_18px_36px_-18px_rgba(120,50,0,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00] active:scale-[0.99]"
    >
      <div className="flex items-start gap-3.5">
        <ProAvatar pro={pro} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="line-clamp-1 text-[17px] font-semibold leading-snug text-gray-900">{pro.name}</p>
            <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-gray-900">
              <Star className="h-3.5 w-3.5 fill-[#FF8C00] text-[#FF8C00]" /> {pro.rating.toFixed(1)}
              <span className="font-normal text-gray-400">({pro.reviews})</span>
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1 text-[13px] text-gray-500">
            <MapPin className="h-3 w-3 text-[#FF8C00]" /> {pro.city} · {pro.years} {COPY[pro.kind].experience}
          </p>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-gray-600">{pro.tagline}. {pro.bio.split('.')[0]}.</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {pro.specialties.map(s => (
          <span key={s} className="rounded-full bg-[#FFF6EB] px-2.5 py-1 text-xs text-[#C25E00]">{s}</span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-dashed border-orange-100 pt-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1 text-[11px] text-gray-400">
            <Languages className="h-3 w-3" /> {pro.languages.map(short).join(' · ')}
          </p>
          <p className="mt-0.5 text-sm text-gray-900">
            {pro.price !== null && <span className="text-gray-500">dès </span>}
            <span className="font-semibold">{price.value}</span>
            <span className="text-gray-500">{price.unit}</span>
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FF8C00] py-2 pl-3.5 pr-2.5 text-sm font-medium text-white transition-transform group-hover:translate-x-0.5">
          Voir le profil <ChevronRight className="h-4 w-4" />
        </span>
      </div>
    </motion.button>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export function ProDirectory({ kind, language, onBack, onNavigate, onOpenMenu }: ProDirectoryProps) {
  const copy = COPY[kind];
  const all = PROS[kind];
  const [query, setQuery] = useState('');
  const [city, setCity] = useState<string | null>(null);
  const [specialty, setSpecialty] = useState<string | null>(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState<Sort>('relevance');
  const [open, setOpen] = useState<Pro | null>(null);
  const close = useCallback(() => setOpen(null), []);

  const cities = useMemo(() => CITY_NAMES.filter(c => all.some(p => p.city === c)), [all]);
  const specialties = useMemo(() => {
    const count = new Map<string, number>();
    all.forEach(p => p.specialties.forEach(s => count.set(s, (count.get(s) ?? 0) + 1)));
    return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([s]) => s);
  }, [all]);
  const featured = useMemo(() => [...all].sort((a, b) => score(b) - score(a)).slice(0, 5), [all]);
  const avg = (all.reduce((s, p) => s + p.rating, 0) / all.length).toFixed(1);

  const results = useMemo(() => {
    const list = all.filter(p =>
      (!city || p.city === city) &&
      (!specialty || p.specialties.includes(specialty)) &&
      (!verifiedOnly || p.verified) &&
      matches(p, query),
    );
    const by: Record<Sort, (a: Pro, b: Pro) => number> = {
      relevance: (a, b) => score(b) - score(a),
      rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
      price: (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
      experience: (a, b) => b.years - a.years,
    };
    return list.sort(by[sort]);
  }, [all, city, specialty, verifiedOnly, query, sort]);

  const filtered = !!(query || city || specialty || verifiedOnly);
  const reset = () => { setQuery(''); setCity(null); setSpecialty(null); setVerifiedOnly(false); };

  const getSuggestions = (draft: string): Suggestion[] => {
    const q = normalize(draft);
    if (q.length < 2) return [];
    const citySug = cities.filter(c => normalize(c).startsWith(q)).map(c => ({ kind: 'city' as const, label: c, sub: `${all.filter(p => p.city === c).length} ${copy.noun[1]}`, city: c }));
    const proSug = all.filter(p => normalize(p.name).split(' ').some(w => w.startsWith(q)) || normalize(p.name).startsWith(q))
      .map(p => ({ kind: 'item' as const, label: p.name, sub: `${p.city} · ${p.specialties[0]}` }));
    return [...citySug, ...proSug].slice(0, 6);
  };

  const n = results.length;
  const noun = n > 1 ? copy.noun[1] : copy.noun[0];

  return (
    <div className="min-h-screen bg-[#FFF6EB] pb-28">
      {/* Hero */}
      <header className="relative h-[19rem] overflow-hidden">
        <ImageWithFallback src={photo(copy.cover, 960)} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-black/80" />
        <div className="relative flex items-center justify-between px-5 pt-5">
          <button onClick={onBack} aria-label="Retour" className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur-md ring-1 ring-white/30 hover:bg-white/30">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button onClick={onOpenMenu} aria-label="Menu" className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur-md ring-1 ring-white/30 hover:bg-white/30">
            <Menu className="h-5 w-5" />
          </button>
        </div>
        <div className="absolute inset-x-0 bottom-0 px-6 pb-12 text-white">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#FFB466]">{copy.kicker}</p>
          <h1 className="mt-1.5 text-[30px] font-semibold leading-[1.05] tracking-tight">{copy.title}</h1>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/80">{copy.subtitle}</p>
          <div className="mt-3 flex items-center gap-3 text-xs text-white/85">
            <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {all.length} {copy.noun[1]}</span>
            <span className="h-1 w-1 rounded-full bg-white/50" />
            <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {cities.length} villes</span>
            <span className="h-1 w-1 rounded-full bg-white/50" />
            <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-[#FFB466] text-[#FFB466]" /> {avg} en moyenne</span>
          </div>
        </div>
      </header>

      {/* Recherche */}
      <div className="relative z-20 -mt-7 px-5">
        <SearchBar
          value={query}
          onSearch={setQuery}
          getSuggestions={getSuggestions}
          onPick={s => {
            if (s.kind === 'city' && s.city) { setCity(s.city); setQuery(''); return; }
            const pro = all.find(p => p.name === s.label);
            if (pro) setOpen(pro);
          }}
          placeholder={copy.placeholder}
        />
      </div>

      {/* À la une */}
      {!filtered && (
        <section className="pt-7">
          <div className="flex items-end justify-between px-6">
            <div>
              <p className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#C25E00]"><Sparkles className="h-3 w-3" /> Sélection</p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-gray-900">{copy.featured}</h2>
            </div>
          </div>
          <div className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-2 scrollbar-hide scroll-pl-6">
            {featured.map(p => <FeaturedCard key={p.id} pro={p} onOpen={() => setOpen(p)} />)}
          </div>
        </section>
      )}

      {/* Filtres */}
      <section className="sticky top-0 z-10 mt-6 bg-[#FFF6EB]/95 pb-3 pt-3 backdrop-blur">
        <div className="flex gap-2 overflow-x-auto px-6 scrollbar-hide">
          <button className={chip(!city)} onClick={() => setCity(null)}>Toutes les villes</button>
          {cities.map(c => (
            <button key={c} className={chip(city === c)} onClick={() => setCity(city === c ? null : c)}>{c}</button>
          ))}
        </div>
        <div className="mt-2 flex gap-2 overflow-x-auto px-6 scrollbar-hide">
          <button
            className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[13px] transition-colors ${verifiedOnly ? 'bg-[#FF8C00] text-white' : 'bg-white text-gray-600 ring-1 ring-orange-100'}`}
            onClick={() => setVerifiedOnly(v => !v)}
          >
            <BadgeCheck className="h-3.5 w-3.5" /> Vérifiés
          </button>
          {specialties.map(s => (
            <button
              key={s}
              onClick={() => setSpecialty(specialty === s ? null : s)}
              className={`shrink-0 rounded-full px-3 py-1 text-[13px] transition-colors ${specialty === s ? 'bg-[#FF8C00] text-white' : 'bg-white text-gray-600 ring-1 ring-orange-100'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      {/* Résultats */}
      <section className="px-5">
        <div className="mb-3 mt-2 flex items-center justify-between px-1">
          <p className="text-sm text-gray-600">
            <span className="font-semibold text-gray-900">{n}</span> {noun}
            {city && <> à {city}</>}
            {query && <> pour « {query} »</>}
          </p>
          <label className="inline-flex items-center gap-1.5 text-sm text-gray-600">
            <SlidersHorizontal className="h-4 w-4 text-gray-400" />
            <select
              value={sort}
              onChange={e => setSort(e.target.value as Sort)}
              aria-label="Trier"
              className="bg-transparent font-medium text-gray-900 focus:outline-none"
            >
              {SORTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>

        {n === 0 ? (
          <div className="rounded-[24px] border border-dashed border-orange-200 bg-white/60 px-6 py-10 text-center">
            <p className="font-medium text-gray-900">Aucun {copy.noun[0]} ne correspond</p>
            <p className="mt-1 text-sm text-gray-500">Essayez une autre ville ou retirez un filtre.</p>
            <button onClick={reset} className="mt-4 rounded-full bg-gray-900 px-4 py-2 text-sm text-white">Tout afficher</button>
          </div>
        ) : (
          <div className="space-y-3">
            {results.map((p, i) => <ProCard key={p.id} pro={p} index={i} onOpen={() => setOpen(p)} />)}
          </div>
        )}

        {/* Passerelle vers les autres services */}
        <div className="mt-8 grid grid-cols-2 gap-3">
          {(['guide', 'planner', 'agency'] as ProKind[]).filter(k => k !== kind).map(k => (
            <button
              key={k}
              onClick={() => onNavigate(k === 'guide' ? 'guides' : k === 'planner' ? 'planners' : 'agencies')}
              className="relative h-28 overflow-hidden rounded-[22px] text-left"
            >
              <ImageWithFallback src={photo(COPY[k].cover, 500)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/10" />
              <span className="absolute bottom-3 left-3 right-3 text-sm font-semibold leading-tight text-white">
                {COPY[k].kicker}
                <span className="mt-0.5 block text-[11px] font-normal text-white/75">{PROS[k].length} profils <ChevronRight className="inline h-3 w-3" /></span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <AnimatePresence>{open && <ProSheet key={open.id} pro={open} onClose={close} />}</AnimatePresence>

      <BottomNav active="trips" onNavigate={onNavigate} language={language} />
    </div>
  );
}
