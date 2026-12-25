import { FormEvent, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, Sparkles, MapPin, ArrowUpRight } from 'lucide-react';
import { openCatalogItem } from './CatalogCard';
import { ImageWithFallback } from './figma/ImageWithFallback';
import {
  CATALOG, CITIES, Category, CatalogItem, MONTHS, filterCatalog, formatPrice, matchesQuery, normalize,
} from '../data/catalog';
import { REGIONS, Region, citiesInRegion, itemsInRegion } from '../data/regions';
import { THEMES } from '../data/themes';

type Nav = (page: string, data?: any) => void;

interface Action { label: string; page: string; data?: any }
interface Message {
  from: 'bot' | 'me';
  text: string;
  items?: CatalogItem[];
  actions?: Action[];
}

const QUICK = [
  'Que faire à Assinie ?',
  'Un bon maquis à Abidjan',
  'Festivals en avril',
  'Où dormir à Man ?',
  'Activités autour de moi',
  'Faut-il un visa ?',
];

const CATEGORY_WORDS: [Category, string[]][] = [
  ['Hébergements', ['dormir', 'hotel', 'hebergement', 'logement', 'nuit', 'lodge', 'campement', 'maison d hote', 'chambre']],
  ['Restauration', ['manger', 'maquis', 'restaurant', 'resto', 'cuisine', 'plat', 'attieke', 'alloco', 'garba', 'kedjenou', 'foutou', 'diner', 'dejeuner']],
  ['Festivals & événements', ['festival', 'evenement', 'fete', 'carnaval', 'concert', 'femua', 'abissa', 'popo']],
  ['Locations de véhicules', ['voiture', 'location', 'louer', '4x4', 'vehicule', 'berline', 'minibus', 'mini car']],
  ['Facilitateurs de voyages', ['guide', 'agence', 'planner', 'organiser', 'accompagnateur']],
  ['Activités à découvrir', ['visiter', 'voir', 'faire', 'activite', 'plage', 'musee', 'parc', 'randonnee', 'cascade', 'nature', 'circuit', 'excursion', 'decouvrir']],
];

const FAQ: { words: string[]; text: string; actions?: Action[] }[] = [
  {
    words: ['visa', 'passeport', 'entree', 'frontiere'],
    text: 'Pour la plupart des visiteurs, un visa est nécessaire. Il se demande en ligne avant le départ (e-Visa officiel de Côte d’Ivoire), puis il est délivré à l’arrivée à l’aéroport d’Abidjan. Vérifiez les conditions de votre pays auprès de l’ambassade.',
  },
  {
    words: ['monnaie', 'argent', 'franc', 'fcfa', 'cfa', 'payer', 'paiement', 'carte bancaire', 'change'],
    text: 'La monnaie est le franc CFA (XOF). Vous pouvez payer avec votre Carte Tourisme VISA dans l’app, et le mobile money est très répandu sur place.',
    actions: [{ label: 'Ma Carte Tourisme', page: 'virtual-card' }],
  },
  {
    words: ['urgence', 'police', 'pompier', 'samu', 'secours', 'hopital', 'medecin'],
    text: 'Numéros d’urgence : Police 110 / 111 / 170, Sapeurs-pompiers 180, SAMU 185.',
  },
  {
    words: ['saison', 'meteo', 'climat', 'pluie', 'quand partir', 'meilleure periode'],
    text: 'Sur le littoral, la grande saison sèche va de décembre à avril, la grande saison des pluies de mai à juillet. Le nord, plus sec, se visite très bien de novembre à mars.',
  },
];

/** Mot ou expression présent en début de mot (« man » ne doit pas matcher « manger »). */
const word = (q: string, w: string) => ` ${q} `.includes(` ${w} `);
const prefix = (q: string, w: string) => ` ${q}`.includes(` ${w}`);

function findCity(q: string) {
  return CITIES.find(c => word(q, normalize(c.name)));
}

function findRegion(q: string): Region | undefined {
  return REGIONS.find(r => {
    const n = normalize(r.kind === 'district-autonome' ? r.chefLieu : r.name);
    return word(q, n) || word(q, normalize(r.chefLieu));
  });
}

export function answer(raw: string): Message {
  const q = normalize(raw).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const has = (w: string) => prefix(q, w);

  for (const f of FAQ) if (f.words.some(has)) return { from: 'bot', text: f.text, actions: f.actions };

  if (['autour de moi', 'pres de moi', 'proche', 'a cote', 'carte'].some(has)) {
    return { from: 'bot', text: 'La carte interactive affiche tous les acteurs du tourisme et les classe du plus proche au plus loin de vous.', actions: [{ label: 'Ouvrir la carte', page: 'around-me' }] };
  }
  if (['itineraire', 'programme', 'sejour de', 'planifier'].some(has)) {
    return { from: 'bot', text: 'Je vous propose de construire votre itinéraire jour par jour : villes, visites, maquis, festivals et hébergements.', actions: [{ label: 'Créer mon itinéraire', page: 'create-itinerary' }, { label: 'Trouver un travel planner', page: 'planners' }] };
  }

  const city = findCity(q);
  const region = city ? undefined : findRegion(q);
  const category = CATEGORY_WORDS.find(([, words]) => words.some(has))?.[0];
  const month = MONTHS.find(m => has(normalize(m)));
  const theme = THEMES.find(t => has(normalize(t.activity)) || has(normalize(t.theme)));

  // Thématique précise (golf, spa, kayak…) sans lieu : on présente la thématique d'abord
  if (theme && !city && !region && !month) {
    const related = CATALOG.filter(i => matchesQuery(i, theme.activity)).sort((x, y) => y.rating - x.rating).slice(0, 3);
    return {
      from: 'bot',
      text: `${theme.theme} – ${theme.activity} : par exemple « ${theme.offer} ».${related.length ? ' Quelques adresses liées :' : ''}`,
      items: related.length ? related : undefined,
      actions: [theme.target.page === 'explore'
        ? { label: 'Voir les offres liées', page: 'explore', data: theme.target.filters }
        : { label: 'Voir les offres liées', page: theme.target.page }],
    };
  }

  // Région sans ville référencée : renvoyer vers son mini-site
  if (region && citiesInRegion(region).length === 0) {
    return {
      from: 'bot',
      text: `${region.kind === 'district-autonome' ? region.name : `La région du ${region.name}`} (chef-lieu ${region.chefLieu}) est en cours de référencement. Son mini-site sera alimenté par la direction régionale.`,
      actions: [{ label: 'Voir le mini-site', page: 'region', data: { regionId: region.id } }, { label: 'Toutes les régions', page: 'regions' }],
    };
  }

  let pool: CatalogItem[] = region ? itemsInRegion(region) : filterCatalog({ city: city?.name });
  if (category) pool = pool.filter(i => i.category === category);
  if (month) pool = pool.filter(i => i.month === month);

  // Mots restants (ex. « attiéké », « plage ») pour affiner, sans vider les résultats
  const extra = q.split(' ').filter(w => w.length > 3 && !['avec', 'pour', 'dans', 'quoi', 'faire', 'quel', 'quelle', 'bon', 'bonne', 'trouver', 'cherche'].includes(w));
  const refined = pool.filter(i => extra.some(w => matchesQuery(i, w) && !normalize(i.city).includes(w)));
  const results = (refined.length ? refined : pool).sort((a, b) => b.rating - a.rating).slice(0, 4);

  if (!city && !region && !category && !month) {
    if (theme) {
      return {
        from: 'bot',
        text: `${theme.theme} – ${theme.activity} : par exemple « ${theme.offer} ». Voici où commencer.`,
        actions: [theme.target.page === 'explore'
          ? { label: 'Voir les offres liées', page: 'explore', data: theme.target.filters }
          : { label: 'Voir les offres liées', page: theme.target.page }],
      };
    }
    const loose = CATALOG.filter(i => matchesQuery(i, raw)).sort((a, b) => b.rating - a.rating).slice(0, 4);
    if (loose.length) return { from: 'bot', text: 'Voici ce que j’ai trouvé :', items: loose };
    return {
      from: 'bot',
      text: 'Je peux vous aider à trouver une destination, un maquis, un hôtel, un festival ou un guide. Dites-moi par exemple une ville et ce que vous cherchez.',
      actions: [{ label: 'Explorer', page: 'explore' }, { label: 'Les régions', page: 'regions' }],
    };
  }

  const where = city ? `à ${city.name}` : region ? (region.kind === 'district-autonome' ? `à ${region.chefLieu}` : `dans la région du ${region.name}`) : 'en Côte d’Ivoire';
  const what = category === 'Hébergements' ? 'Où dormir' : category === 'Restauration' ? 'Où manger' : category === 'Festivals & événements' ? 'Les festivals' : category === 'Locations de véhicules' ? 'Location de véhicules' : category === 'Facilitateurs de voyages' ? 'Guides et agences' : 'À découvrir';

  if (!results.length) {
    return {
      from: 'bot',
      text: `Je n’ai pas encore d’adresse pour « ${what.toLowerCase()} » ${where}${month ? ` en ${month.toLowerCase()}` : ''}. Essayez une ville voisine ou demandez à un travel planner.`,
      actions: [{ label: 'Trouver un travel planner', page: 'planners' }, { label: 'Voir la carte', page: 'around-me' }],
    };
  }

  const actions: Action[] = [];
  if (city) actions.push({ label: `Tout ${city.name}`, page: 'destinations', data: { city: city.name } });
  if (region) actions.push({ label: 'Mini-site de la région', page: 'region', data: { regionId: region.id } });
  if (category === 'Festivals & événements') actions.push({ label: 'Calendrier des festivals', page: 'events' });
  if (category === 'Restauration') actions.push({ label: 'Maquis référencés', page: 'maquis' });

  return { from: 'bot', text: `${what} ${where}${month ? ` en ${month.toLowerCase()}` : ''} :`, items: results, actions };
}

export function Assistant({ onNavigate }: { onNavigate: Nav }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { from: 'bot', text: 'Akwaba ! Je suis l’assistant Côte d’Ivoire Tourisme. Posez-moi une question : une ville, un maquis, un festival, un hôtel, une démarche…' },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  const ask = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setMessages(m => [...m, { from: 'me', text: t }]);
    setDraft('');
    setTyping(true);
    window.setTimeout(() => {
      setMessages(m => [...m, answer(t)]);
      setTyping(false);
    }, 450);
  };

  const go = (page: string, data?: any) => {
    setOpen(false);
    onNavigate(page, data);
  };

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-40 mx-auto flex max-w-lg justify-end px-4">
        <AnimatePresence>
          {!open && (
            <motion.button
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              onClick={() => setOpen(true)}
              aria-label="Ouvrir l’assistant"
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-gray-900 py-3 pl-3.5 pr-4 text-sm text-white shadow-[0_10px_30px_-8px_rgba(0,0,0,0.5)] active:scale-95"
            >
              <span className="grid size-7 place-items-center rounded-full bg-[#FF8C00]"><MessageCircle className="h-4 w-4" /></span>
              Assistant
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 mx-auto flex max-w-lg flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ y: 40 }}
              animate={{ y: 0 }}
              exit={{ y: 40 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative mt-auto flex h-[85vh] flex-col overflow-hidden rounded-t-3xl bg-[#FFF6EB]"
              role="dialog"
              aria-label="Assistant Côte d’Ivoire Tourisme"
            >
              <div className="flex items-center gap-3 bg-[#FF8C00] px-4 py-3 text-white">
                <span className="grid size-10 place-items-center rounded-full bg-white/20"><Sparkles className="h-5 w-5" /></span>
                <div className="min-w-0 flex-1">
                  <p className="leading-tight">Assistant Côte d’Ivoire Tourisme</p>
                  <p className="text-xs text-white/85">S’orienter, trouver, se renseigner</p>
                </div>
                <button onClick={() => setOpen(false)} aria-label="Fermer" className="grid size-9 place-items-center rounded-full bg-white/20"><X className="h-5 w-5" /></button>
              </div>

              <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {messages.map((m, i) => (
                  <div key={i} className={m.from === 'me' ? 'flex justify-end' : ''}>
                    <div className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm ${m.from === 'me' ? 'rounded-br-md bg-[#FF8C00] text-white' : 'rounded-bl-md bg-white text-gray-800 ring-1 ring-orange-100'}`}>
                      {m.text}
                    </div>
                    {m.items && (
                      <div className="mt-2 space-y-2">
                        {m.items.map(it => (
                          <button key={it.id} onClick={() => { setOpen(false); openCatalogItem(onNavigate, it, 'assistant'); }} className="flex w-full max-w-[88%] items-center gap-3 rounded-2xl bg-white p-2 text-left ring-1 ring-orange-100 hover:bg-orange-50">
                            <ImageWithFallback src={it.image} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm text-gray-900">{it.name}</span>
                              <span className="flex items-center gap-1 truncate text-xs text-gray-500"><MapPin className="h-3 w-3 shrink-0" /> {it.address}{it.date ? ` · ${it.date}` : ''}</span>
                            </span>
                            <span className="shrink-0 text-xs text-[#C25E00]">{formatPrice(it)}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {m.actions && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {m.actions.map(a => (
                          <button key={a.label} onClick={() => go(a.page, a.data)} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#C25E00] ring-1 ring-orange-200 hover:bg-orange-50">
                            {a.label} <ArrowUpRight className="h-3 w-3" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {typing && (
                  <div className="inline-flex gap-1 rounded-2xl rounded-bl-md bg-white px-3.5 py-3 ring-1 ring-orange-100">
                    {[0, 1, 2].map(d => <span key={d} className="size-1.5 animate-bounce rounded-full bg-[#FF8C00]" style={{ animationDelay: `${d * 120}ms` }} />)}
                  </div>
                )}
              </div>

              <div className="scrollbar-hide flex gap-2 overflow-x-auto px-4 pb-2">
                {QUICK.map(s => (
                  <button key={s} onClick={() => ask(s)} className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs text-gray-700 ring-1 ring-orange-200 hover:bg-orange-50">{s}</button>
                ))}
              </div>
              <form onSubmit={(e: FormEvent) => { e.preventDefault(); ask(draft); }} className="flex items-center gap-2 border-t border-orange-100 bg-white px-3 py-3">
                <input
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  placeholder="Écrivez votre question…"
                  aria-label="Votre question"
                  className="min-w-0 flex-1 rounded-full bg-gray-100 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#FF8C00]"
                />
                <button type="submit" aria-label="Envoyer" disabled={!draft.trim()} className="grid size-10 place-items-center rounded-full bg-[#FF8C00] text-white disabled:opacity-40">
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
