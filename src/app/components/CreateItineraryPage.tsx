import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Plus, X, Calendar, Save, Trash2, Menu, UtensilsCrossed, Bed, Camera, Download, CreditCard, Flame, PartyPopper, Car, Search, Star, CalendarDays, ChevronLeft, ChevronRight, Check, Sparkles, Lock } from 'lucide-react';
import { ReactNode, useMemo, useState } from 'react';
import { CATALOG, CITIES, CITY_NAMES, CatalogItem, MONTHS, formatPrice, matchesQuery } from '../data/catalog';
import { BRAND_NAME } from './BrandLogo';
import { photo } from '../data/photos';

interface CreateItineraryPageProps {
  language: 'fr' | 'en' | 'ar';
  onBack: () => void;
  onSave: (itinerary: CustomItinerary) => void;
  onOpenMenu: () => void;
  onNavigate: (page: string, data?: any) => void;
}

interface ItineraryActivity {
  id: string;
  type: 'restaurant' | 'hebergement' | 'visite' | 'maquis' | 'festival' | 'autre';
  name: string;
  city: string;
  description: string;
  price: number;
  image?: string;
}

interface DayPlan {
  id: string;
  dayNumber: number;
  date: string;
  city: string;
  activities: ItineraryActivity[];
}

export interface CustomItinerary {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  destinations: string[];
  days: DayPlan[];
  totalPrice: number;
  createdAt: string;
}

// Données : catalogue commun de l'application (mêmes lieux et prix que Destinations / Explorer)
const cities = CITY_NAMES;

type PickType = ItineraryActivity['type'];

const ACTIVITY_TYPES: { type: PickType; label: string; labelEn: string; picker: string; icon: typeof Camera; tone: string }[] = [
  { type: 'visite', label: 'Visite', labelEn: 'Visit', picker: 'une visite', icon: Camera, tone: 'bg-sky-50 text-sky-700 hover:bg-sky-100' },
  { type: 'maquis', label: 'Maquis', labelEn: 'Maquis', picker: 'un maquis', icon: Flame, tone: 'bg-orange-50 text-[#E07000] hover:bg-orange-100' },
  { type: 'festival', label: 'Festival', labelEn: 'Festival', picker: 'un festival ou une fête', icon: PartyPopper, tone: 'bg-rose-50 text-rose-700 hover:bg-rose-100' },
  { type: 'restaurant', label: 'Restaurant', labelEn: 'Restaurant', picker: 'un restaurant', icon: UtensilsCrossed, tone: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' },
  { type: 'hebergement', label: 'Hébergement', labelEn: 'Stay', picker: 'un hébergement', icon: Bed, tone: 'bg-violet-50 text-violet-700 hover:bg-violet-100' },
  { type: 'autre', label: 'Transport & guide', labelEn: 'Transport & guide', picker: 'un transport ou un guide', icon: Car, tone: 'bg-stone-100 text-stone-700 hover:bg-stone-200' },
];

const typeOf = (item: CatalogItem): PickType => {
  if (item.subCategory === 'Maquis') return 'maquis';
  if (item.subCategory === 'Restaurants') return 'restaurant';
  if (item.category === 'Festivals & événements') return 'festival';
  if (item.category === 'Hébergements') return 'hebergement';
  if (item.category === 'Activités à découvrir') return 'visite';
  return 'autre';
};

// Les prestations « sur devis » ne peuvent pas être chiffrées dans un itinéraire.
const pickable = CATALOG.filter(i => i.price !== null);

function ActivityIcon({ type, className = 'w-4 h-4' }: { type: ItineraryActivity['type']; className?: string }) {
  const def = ACTIVITY_TYPES.find(t => t.type === type) ?? ACTIVITY_TYPES[ACTIVITY_TYPES.length - 1];
  const Icon = def.icon;
  return <Icon className={`${className} ${def.tone.split(' ').find(c => c.startsWith('text-'))}`} />;
}

/** Date locale au format AAAA-MM-JJ (sans décalage de fuseau). */
function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function fromISO(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
function addDaysISO(iso: string, n: number) {
  const d = fromISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}
/** « mar. 14 janv. » (court) ou « mardi 14 janvier » (long) */
function fmtDay(iso: string, style: 'short' | 'long' | 'medium' = 'medium') {
  if (!iso) return '';
  const opts: Intl.DateTimeFormatOptions =
    style === 'long' ? { weekday: 'long', day: 'numeric', month: 'long' }
    : style === 'short' ? { weekday: 'short', day: 'numeric' }
    : { weekday: 'short', day: 'numeric', month: 'short' };
  return fromISO(iso).toLocaleDateString('fr-FR', opts);
}

/** Barre d'action fixée en bas, dans la largeur de l'app. */
function BottomBar({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-lg border-t border-orange-100 bg-[#FFF6EB]/95 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
      {children}
    </div>
  );
}

export function CreateItineraryPage({ language, onBack, onSave, onOpenMenu, onNavigate }: CreateItineraryPageProps) {
  const [step, setStep] = useState<'dates' | 'days' | 'summary'>('dates');
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [days, setDays] = useState<DayPlan[]>([]);
  const [currentDayIndex, setCurrentDayIndex] = useState(0);
  const [showActivityPicker, setShowActivityPicker] = useState(false);
  const [activityType, setActivityType] = useState<ItineraryActivity['type'] | null>(null);
  const [pickerQuery, setPickerQuery] = useState('');
  const [pickerAllCities, setPickerAllCities] = useState(false);
  
  // Payment states
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'standard' | 'sublime' | null>(null);
  const [paymentStep, setPaymentStep] = useState<'method' | 'details' | 'processing' | 'success'>('method');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [standardPaymentType, setStandardPaymentType] = useState<'card' | 'mobile'>('card');
  const [mobileMoneyProvider, setMobileMoneyProvider] = useState<'wave' | 'orange' | 'mtn' | 'moov' | null>(null);

  // Calculer le nombre de jours
  const calculateDays = () => {
    if (!startDate || !endDate) return 0;
    const diff = Math.round((fromISO(endDate).getTime() - fromISO(startDate).getTime()) / 86400000);
    return diff < 0 ? 0 : diff + 1;
  };

  // Initialiser les jours
  const initializeDays = () => {
    const numDays = calculateDays();
    if (numDays === 0) return;

    const newDays: DayPlan[] = [];

    for (let i = 0; i < numDays; i++) {
      newDays.push({
        id: `day-${i + 1}`,
        dayNumber: i + 1,
        date: addDaysISO(startDate, i),
        city: '',
        activities: []
      });
    }

    // On garde le programme déjà saisi si les jours correspondent
    setDays(prev => newDays.map(d => {
      const old = prev.find(p => p.date === d.date);
      return old ? { ...old, dayNumber: d.dayNumber, id: d.id } : d;
    }));
    setCurrentDayIndex(0);
    setStep('days');
  };

  // Ajouter une activité au jour en cours
  const addActivityToDay = (activity: CatalogItem) => {
    const type = typeOf(activity);
    const newActivity: ItineraryActivity = {
      id: `${type}-${activity.id}-${Date.now()}`,
      type,
      name: activity.name,
      city: activity.city,
      description: activity.description,
      price: activity.price ?? 0,
      image: activity.image
    };

    // Copie immuable : on ne modifie pas l'état React en place
    setDays(prev => prev.map((day, idx) => idx !== currentDayIndex ? day : {
      ...day,
      city: day.city || activity.city,
      activities: [...day.activities, newActivity],
    }));
    closePicker();
  };

  const openPicker = (type: ItineraryActivity['type']) => {
    setActivityType(type);
    setPickerQuery('');
    setPickerAllCities(false);
    setShowActivityPicker(true);
  };

  const closePicker = () => {
    setShowActivityPicker(false);
    setActivityType(null);
  };

  // Supprimer une activité
  const removeActivity = (dayIndex: number, activityId: string) => {
    setDays(prev => prev.map((day, idx) => idx !== dayIndex ? day : {
      ...day,
      activities: day.activities.filter(a => a.id !== activityId),
    }));
  };

  // Changer la ville du jour
  const updateDayCity = (dayIndex: number, city: string) => {
    setDays(prev => prev.map((day, idx) => idx !== dayIndex ? day : { ...day, city }));
  };

  // Calculer le prix total
  const calculateTotalPrice = () => {
    return days.reduce((total, day) => {
      return total + day.activities.reduce((dayTotal, activity) => dayTotal + activity.price, 0);
    }, 0);
  };
  
  // Calculer le prix avec la réduction de la carte virtuelle (30 %)
  const calculateFinalPrice = () => {
    const total = calculateTotalPrice();
    if (paymentMethod === 'sublime') {
      return total * 0.7; // 30% de réduction
    }
    return total;
  };
  
  // Grouper les activités par prestataire
  const getProviderBreakdown = () => {
    const providers: { [key: string]: number } = {};
    days.forEach(day => {
      day.activities.forEach(activity => {
        if (!providers[activity.name]) {
          providers[activity.name] = 0;
        }
        providers[activity.name] += activity.price;
      });
    });
    return providers;
  };
  
  // Traiter le paiement
  const processPayment = () => {
    setPaymentStep('processing');
    
    // Simuler le traitement du paiement
    setTimeout(() => {
      // Générer un ID de transaction unique
      const transactionId = `TXN-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      
      // Enregistrer l'itinéraire d'abord
      const itinerary: CustomItinerary = {
        id: `itin-${Date.now()}`,
        title: title,
        startDate: startDate,
        endDate: endDate,
        destinations: Array.from(new Set(days.map(d => d.city).filter(c => c))),
        days: days,
        totalPrice: calculateTotalPrice(),
        createdAt: new Date().toISOString(),
      };
      
      onSave(itinerary);
      
      // Rediriger vers la page de succès avec facture et QR code
      const totalAmount = calculateTotalPrice();
      onNavigate('payment-success', {
        itineraryTitle: title,
        totalAmount: totalAmount,
        transactionId: transactionId,
        paymentMethod: paymentMethod, // 'sublime' ou 'standard'
      });
      
      // Réinitialiser l'état
      setShowPaymentModal(false);
      setPaymentMethod(null);
      setPaymentStep('method');
      setCardNumber('');
      setCardExpiry('');
      setCardCVV('');
      setPhoneNumber('');
    }, 2000); // 2 secondes pour simuler le traitement
  };
  
  // Calculer le prix avec la réduction de la carte virtuelle
  const getFinalPrice = () => {
    const price = calculateTotalPrice();
    if (paymentMethod === 'sublime') {
      return price * 0.7; // 30% de réduction
    }
    return price;
  };
  
  // Sauvegarder l'itinéraire
  const handleSave = () => {
    if (!title || days.length === 0) {
      alert(language === 'fr' ? 'Veuillez remplir tous les champs' : 'Please fill all fields');
      return;
    }

    const destinations = [...new Set(days.map(d => d.city).filter(c => c))];

    const itinerary: CustomItinerary = {
      id: Date.now().toString(),
      title,
      startDate,
      endDate,
      destinations,
      days,
      totalPrice: calculateTotalPrice(),
      createdAt: new Date().toISOString()
    };

    onSave(itinerary);
  };

  // Télécharger en PDF (simulation)
  const downloadPDF = () => {
    const pdfContent = `
${BRAND_NAME} - ITINÉRAIRE DE VOYAGE
============================================

${title}
Du ${startDate} au ${endDate}

RÉCAPITULATIF
-------------
${days.map((day, idx) => `
JOUR ${day.dayNumber} - ${day.date} - ${day.city || 'Ville non définie'}
${day.activities.map(act => `  • ${act.name} (${act.type}) - ${act.price} FCFA`).join('\n')}
Total Jour ${day.dayNumber}: ${day.activities.reduce((sum, a) => sum + a.price, 0)} FCFA
`).join('\n')}

PRIX TOTAL: ${calculateTotalPrice()} FCFA

Généré le ${new Date().toLocaleDateString('fr-FR')}
    `.trim();

    const blob = new Blob([pdfContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `itineraire-${title.replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Mois du jour en cours (pour signaler les festivals qui tombent pendant le voyage)
  const currentDay = days[currentDayIndex];
  const tripMonths = useMemo(
    () => new Set(days.map(d => MONTHS[new Date(d.date).getMonth()])),
    [days],
  );

  // Activités proposées : type choisi + ville du jour (sauf « Toutes les villes ») + recherche
  const pickerItems = useMemo(() => {
    if (!activityType) return [];
    const city = currentDay?.city;
    const items = pickable.filter(i =>
      typeOf(i) === activityType &&
      (pickerAllCities || !city || i.city === city) &&
      matchesQuery(i, pickerQuery),
    );
    // Festivals : ceux qui ont lieu pendant le voyage d'abord
    if (activityType === 'festival') {
      items.sort((a, b) => Number(tripMonths.has(b.month ?? '')) - Number(tripMonths.has(a.month ?? '')));
    }
    return items;
  }, [activityType, currentDay?.city, pickerAllCities, pickerQuery, tripMonths]);

  const pickerDef = ACTIVITY_TYPES.find(t => t.type === activityType);

  const STEPS: { key: typeof step; label: string }[] = [
    { key: 'dates', label: 'Le voyage' },
    { key: 'days', label: 'Jour par jour' },
    { key: 'summary', label: 'Récapitulatif' },
  ];
  const stepIndex = STEPS.findIndex(s => s.key === step);
  const nbDays = calculateDays();
  const datesValid = !!startDate && !!endDate && endDate >= startDate;
  const tripTotal = calculateTotalPrice();
  const activityCount = days.reduce((n, d) => n + d.activities.length, 0);
  const tripCities = Array.from(new Set(days.map(d => d.city).filter(Boolean)));

  const setDuration = (n: number) => {
    const from = startDate || toISO(new Date());
    if (!startDate) setStartDate(from);
    setEndDate(addDaysISO(from, n - 1));
  };

  return (
    <div className="min-h-screen bg-[#FFF6EB] pb-32">
      {/* En-tête + étapes */}
      <div className="sticky top-0 z-30 bg-[#FF8C00] px-5 pb-4 pt-4 text-white shadow-[0_10px_30px_-18px_rgba(120,50,0,0.8)]">
        <div className="flex items-center justify-between gap-3">
          <button onClick={step === 'dates' ? onBack : () => setStep(step === 'summary' ? 'days' : 'dates')} aria-label="Retour" className="grid size-10 place-items-center rounded-full bg-white/20 hover:bg-white/30">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0 text-center">
            <h1 className="text-lg leading-tight">{language === 'fr' ? 'Créer mon itinéraire' : 'Create my itinerary'}</h1>
            <p className="truncate text-xs text-white/85">{step === 'dates' ? 'Étape 1 sur 3' : title || 'Mon voyage'}</p>
          </div>
          <button onClick={onOpenMenu} aria-label="Menu" className="grid size-10 place-items-center rounded-full bg-white/20 hover:bg-white/30">
            <Menu className="h-5 w-5" />
          </button>
        </div>
        <ol className="mt-4 grid grid-cols-3 gap-2">
          {STEPS.map((s, i) => (
            <li key={s.key} className="min-w-0">
              <div className="h-1.5 overflow-hidden rounded-full bg-white/25">
                <motion.div className="h-full rounded-full bg-white" initial={false} animate={{ width: i <= stepIndex ? '100%' : '0%' }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} />
              </div>
              <p className={`mt-1.5 truncate text-[11px] ${i === stepIndex ? 'font-semibold text-white' : 'text-white/75'}`}>{i + 1}. {s.label}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Étape 1 : le voyage */}
      {step === 'dates' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="space-y-4 px-5 py-5">
          <div className="relative h-44 overflow-hidden rounded-3xl text-white shadow-md">
            <img src={photo('dentMan', 960)} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#7A3300]/90 via-[#C25E00]/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/85">Votre voyage, à votre rythme</p>
              <p className="mt-1 text-2xl leading-tight tracking-[-0.02em]">Composez votre Côte d’Ivoire, jour après jour</p>
            </div>
          </div>

          <section className="rounded-3xl bg-white p-5 ring-1 ring-orange-100">
            <label htmlFor="trip-title" className="text-sm font-medium text-gray-900">{language === 'fr' ? 'Nom de votre voyage' : 'Trip name'}</label>
            <input
              id="trip-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={language === 'fr' ? 'Ex. : Découverte de la Côte d’Ivoire' : 'Ex: Discovering Ivory Coast'}
              className="mt-2 w-full rounded-2xl bg-gray-50 px-4 py-3.5 text-base text-gray-900 ring-1 ring-gray-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF8C00]"
            />
            <div className="scrollbar-hide -mx-5 mt-3 flex gap-2 overflow-x-auto px-5">
              {['Week-end à Assinie', 'Grand tour de Côte d’Ivoire', 'Escapade dans l’Ouest', 'Le Nord sénoufo'].map(s => (
                <button key={s} onClick={() => setTitle(s)} className={`shrink-0 rounded-full px-3 py-1.5 text-xs transition-colors ${title === s ? 'bg-[#FF8C00] text-white' : 'bg-orange-50 text-[#C25E00] hover:bg-orange-100'}`}>{s}</button>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-white p-5 ring-1 ring-orange-100">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-full bg-orange-50"><Calendar className="h-4 w-4 text-[#FF8C00]" /></span>
              <h3 className="text-sm font-medium text-gray-900">{language === 'fr' ? 'Quand partez-vous ?' : 'When are you going?'}</h3>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="block rounded-2xl bg-gray-50 px-3.5 py-2.5 ring-1 ring-gray-200 focus-within:ring-2 focus-within:ring-[#FF8C00]">
                <span className="block text-[11px] uppercase tracking-wide text-gray-500">{language === 'fr' ? 'Départ' : 'Start'}</span>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full bg-transparent text-sm text-gray-900 focus:outline-none" />
              </label>
              <label className="block rounded-2xl bg-gray-50 px-3.5 py-2.5 ring-1 ring-gray-200 focus-within:ring-2 focus-within:ring-[#FF8C00]">
                <span className="block text-[11px] uppercase tracking-wide text-gray-500">{language === 'fr' ? 'Retour' : 'End'}</span>
                <input type="date" value={endDate} min={startDate} onChange={(e) => setEndDate(e.target.value)} className="w-full bg-transparent text-sm text-gray-900 focus:outline-none" />
              </label>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {[{ n: 2, l: 'Week-end' }, { n: 4, l: '4 jours' }, { n: 7, l: '1 semaine' }, { n: 14, l: '2 semaines' }].map(d => (
                <button key={d.n} onClick={() => setDuration(d.n)} className={`rounded-full px-3 py-1.5 text-xs transition-colors ${datesValid && nbDays === d.n ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>{d.l}</button>
              ))}
            </div>
            <AnimatePresence>
              {datesValid && (
                <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-3 overflow-hidden rounded-2xl bg-orange-50 px-4 py-3 text-sm text-[#C25E00]">
                  <strong>{nbDays} jour{nbDays > 1 ? 's' : ''}</strong>{nbDays > 1 ? ` · ${nbDays - 1} nuit${nbDays > 2 ? 's' : ''}` : ''} — du {fmtDay(startDate)} au {fmtDay(endDate)}
                </motion.p>
              )}
              {startDate && endDate && !datesValid && (
                <p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">La date de retour doit être après le départ.</p>
              )}
            </AnimatePresence>
          </section>

          <BottomBar>
            <button
              onClick={initializeDays}
              disabled={!title.trim() || !datesValid}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FF8C00] py-4 text-white shadow-[0_12px_24px_-12px_rgba(255,140,0,0.9)] transition-all active:scale-[0.98] disabled:bg-gray-300 disabled:shadow-none"
            >
              {language === 'fr' ? 'Planifier les jours' : 'Plan days'} <ChevronRight className="h-5 w-5" />
            </button>
          </BottomBar>
        </motion.div>
      )}

      {/* Étape 2 : jour par jour */}
      {step === 'days' && currentDay && (
        <div className="py-4">
          {/* Jours */}
          <div className="scrollbar-hide edge-fade flex gap-2 overflow-x-auto px-5 pb-1">
            {days.map((day, index) => {
              const on = currentDayIndex === index;
              return (
                <button
                  key={day.id}
                  onClick={() => setCurrentDayIndex(index)}
                  className={`relative w-[5.5rem] shrink-0 rounded-2xl px-3 py-2.5 text-left transition-all ${on ? 'bg-gray-900 text-white shadow-lg' : 'bg-white text-gray-800 ring-1 ring-orange-100'}`}
                >
                  <span className={`block text-[10px] font-semibold uppercase tracking-wide ${on ? 'text-[#FFB547]' : 'text-[#E07000]'}`}>Jour {day.dayNumber}</span>
                  <span className="block text-sm leading-tight">{fmtDay(day.date, 'short')}</span>
                  <span className={`mt-0.5 block truncate text-[11px] ${on ? 'text-white/75' : 'text-gray-500'}`}>{day.city || '—'}</span>
                  {day.activities.length > 0 && (
                    <span className="absolute right-2 top-2 grid size-5 place-items-center rounded-full bg-[#FF8C00] text-[10px] font-semibold text-white">{day.activities.length}</span>
                  )}
                </button>
              );
            })}
          </div>

          <motion.div key={currentDayIndex} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="space-y-4 px-5 pt-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E07000]">Jour {currentDay.dayNumber} sur {days.length}</p>
              <h2 className="text-2xl capitalize leading-tight tracking-[-0.02em] text-gray-900">{fmtDay(currentDay.date, 'long')}</h2>
            </div>

            {/* Ville du jour */}
            <section>
              <h3 className="mb-2 text-sm font-medium text-gray-900">{language === 'fr' ? 'Où êtes-vous ce jour-là ?' : 'Where are you that day?'}</h3>
              <div className="scrollbar-hide edge-fade -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1">
                {CITIES.map(c => {
                  const on = currentDay.city === c.name;
                  return (
                    <button key={c.name} onClick={() => updateDayCity(currentDayIndex, on ? '' : c.name)} className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl text-left transition-all ${on ? 'ring-[3px] ring-[#FF8C00] ring-offset-2 ring-offset-[#FFF6EB]' : ''}`}>
                      <img src={c.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                      <div className={`absolute inset-0 ${on ? 'bg-[#FF8C00]/45' : 'bg-gradient-to-t from-black/70 to-transparent'}`} />
                      <span className="absolute inset-x-0 bottom-0 truncate p-2 text-xs font-medium text-white">{c.name}</span>
                      {on && <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-white text-[#FF8C00]"><Check className="h-3.5 w-3.5" /></span>}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Ajouter */}
            <section className="rounded-3xl bg-white p-4 ring-1 ring-orange-100">
              <h3 className="mb-3 text-sm font-medium text-gray-900">{language === 'fr' ? 'Ajouter au programme' : 'Add to the plan'}</h3>
              <div className="grid grid-cols-3 gap-2">
                {ACTIVITY_TYPES.map(({ type, label, labelEn, icon: Icon }) => (
                  <button key={type} onClick={() => openPicker(type)} className="group flex flex-col items-center gap-1.5 rounded-2xl bg-gray-50 px-2 py-3 text-center transition-all hover:bg-orange-50 active:scale-95">
                    <span className="grid size-10 place-items-center rounded-full bg-white shadow-sm ring-1 ring-orange-100 transition-colors group-hover:bg-[#FF8C00] group-hover:text-white">
                      <Icon className="h-5 w-5 text-[#FF8C00] group-hover:text-white" />
                    </span>
                    <span className="text-xs leading-tight text-gray-700">{language === 'fr' ? label : labelEn}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Programme du jour */}
            <section>
              <div className="mb-2 flex items-baseline justify-between">
                <h3 className="text-sm font-medium text-gray-900">{language === 'fr' ? 'Programme du jour' : 'Day plan'}</h3>
                {currentDay.activities.length > 0 && (
                  <span className="text-sm text-gray-500">{currentDay.activities.reduce((sum, a) => sum + a.price, 0).toLocaleString('fr-FR')} FCFA</span>
                )}
              </div>
              {currentDay.activities.length === 0 ? (
                <div className="rounded-3xl border-2 border-dashed border-orange-200 px-6 py-8 text-center">
                  <Sparkles className="mx-auto h-6 w-6 text-[#FF8C00]" />
                  <p className="mt-2 text-sm text-gray-700">Rien de prévu pour l’instant.</p>
                  <p className="mt-0.5 text-xs text-gray-500">{currentDay.city ? `Ajoutez une visite, un maquis ou un festival à ${currentDay.city}.` : 'Choisissez une ville, puis ajoutez une visite, un maquis…'}</p>
                </div>
              ) : (
                <ol className="relative space-y-3 pl-6 before:absolute before:bottom-4 before:left-[9px] before:top-4 before:w-0.5 before:rounded-full before:bg-orange-200">
                  <AnimatePresence initial={false}>
                    {currentDay.activities.map(activity => (
                      <motion.li key={activity.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} className="relative">
                        <span className="absolute -left-6 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded-full bg-[#FF8C00] ring-4 ring-[#FFF6EB]" />
                        <div className="flex items-center gap-3 rounded-2xl bg-white p-2 ring-1 ring-orange-100">
                          {activity.image && <img src={activity.image} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />}
                          <div className="min-w-0 flex-1">
                            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#E07000]">
                              <ActivityIcon type={activity.type} className="h-3.5 w-3.5" />
                              {ACTIVITY_TYPES.find(t => t.type === activity.type)?.label}
                            </p>
                            <h4 className="truncate text-sm font-medium text-gray-900">{activity.name}</h4>
                            <p className="text-xs text-gray-500">{activity.city} · {activity.price ? `${activity.price.toLocaleString('fr-FR')} FCFA` : 'Gratuit'}</p>
                          </div>
                          <button onClick={() => removeActivity(currentDayIndex, activity.id)} aria-label={`Retirer ${activity.name}`} className="grid size-9 shrink-0 place-items-center rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ol>
              )}
            </section>
          </motion.div>

          <BottomBar>
            <div className="mb-2 flex items-center justify-between px-1 text-xs text-gray-500">
              <span>{activityCount} activité{activityCount > 1 ? 's' : ''} · {tripCities.length} ville{tripCities.length > 1 ? 's' : ''}</span>
              <span>Total : <strong className="text-gray-900">{tripTotal.toLocaleString('fr-FR')} FCFA</strong></span>
            </div>
            <div className="flex gap-2">
              {currentDayIndex > 0 && (
                <button onClick={() => setCurrentDayIndex(currentDayIndex - 1)} aria-label="Jour précédent" className="grid w-14 shrink-0 place-items-center rounded-2xl bg-white text-gray-800 ring-1 ring-gray-200">
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}
              {currentDayIndex < days.length - 1 ? (
                <button onClick={() => setCurrentDayIndex(currentDayIndex + 1)} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#FF8C00] py-3.5 text-white shadow-[0_12px_24px_-12px_rgba(255,140,0,0.9)] active:scale-[0.98]">
                  Jour {currentDay.dayNumber + 1} <ChevronRight className="h-5 w-5" />
                </button>
              ) : (
                <button onClick={() => setStep('summary')} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gray-900 py-3.5 text-white active:scale-[0.98]">
                  {language === 'fr' ? 'Voir le récapitulatif' : 'View summary'} <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>
          </BottomBar>
        </div>
      )}

      {/* Étape 3 : récapitulatif */}
      {step === 'summary' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="space-y-4 px-5 py-5">
          <section className="relative overflow-hidden rounded-3xl bg-gray-900 p-5 text-white">
            {(() => { const c = CITIES.find(x => x.name === tripCities[0]); return c ? <img src={c.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" /> : null; })()}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/20" />
            <div className="relative">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFB547]">Votre itinéraire</p>
              <h2 className="mt-1 text-2xl leading-tight tracking-[-0.02em]">{title}</h2>
              <p className="mt-1 text-sm text-white/80">Du {fmtDay(startDate)} au {fmtDay(endDate)}</p>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {[{ v: days.length, l: `jour${days.length > 1 ? 's' : ''}` }, { v: tripCities.length, l: `ville${tripCities.length > 1 ? 's' : ''}` }, { v: activityCount, l: `activité${activityCount > 1 ? 's' : ''}` }].map(x => (
                  <div key={x.l} className="rounded-2xl bg-white/10 py-2.5 backdrop-blur-sm">
                    <p className="text-xl font-semibold">{x.v}</p>
                    <p className="text-[11px] text-white/75">{x.l}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-3xl bg-white p-5 ring-1 ring-orange-100">
            <ol className="space-y-5">
              {days.map(day => (
                <li key={day.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-medium text-gray-900">
                      <span className="text-[#E07000]">J{day.dayNumber}</span> · <span className="capitalize">{fmtDay(day.date)}</span>
                    </p>
                    <span className="truncate text-xs text-gray-500">{day.city || 'Ville libre'}</span>
                  </div>
                  {day.activities.length === 0 ? (
                    <p className="mt-1 text-sm text-gray-400">{language === 'fr' ? 'Journée libre' : 'Free day'}</p>
                  ) : (
                    <ul className="mt-2 space-y-1.5">
                      {day.activities.map(activity => (
                        <li key={activity.id} className="flex items-center gap-2 text-sm">
                          <ActivityIcon type={activity.type} />
                          <span className="min-w-0 flex-1 truncate text-gray-700">{activity.name}</span>
                          <span className="shrink-0 text-gray-500">{activity.price ? `${activity.price.toLocaleString('fr-FR')} F` : 'Gratuit'}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
            <div className="mt-5 flex items-center justify-between rounded-2xl bg-orange-50 px-4 py-3.5">
              <span className="text-sm text-gray-700">{language === 'fr' ? 'Total estimé' : 'Estimated total'}</span>
              <span className="text-2xl font-semibold tracking-[-0.02em] text-gray-900">{tripTotal.toLocaleString('fr-FR')} <span className="text-sm font-normal text-gray-500">FCFA</span></span>
            </div>
          </section>

          <div className="grid grid-cols-2 gap-2">
            <button onClick={handleSave} className="flex items-center justify-center gap-2 rounded-2xl bg-white py-3.5 text-sm font-medium text-gray-900 ring-1 ring-gray-200 active:scale-[0.98]">
              <Save className="h-4 w-4 text-[#FF8C00]" /> {language === 'fr' ? 'Enregistrer' : 'Save'}
            </button>
            <button onClick={downloadPDF} className="flex items-center justify-center gap-2 rounded-2xl bg-white py-3.5 text-sm font-medium text-gray-900 ring-1 ring-gray-200 active:scale-[0.98]">
              <Download className="h-4 w-4 text-[#FF8C00]" /> {language === 'fr' ? 'Télécharger' : 'Download'}
            </button>
          </div>
          <button onClick={() => setStep('days')} className="w-full py-2 text-sm text-gray-500 underline-offset-4 hover:underline">
            {language === 'fr' ? 'Modifier le programme' : 'Edit the plan'}
          </button>

          <BottomBar>
            <button
              onClick={() => { setShowPaymentModal(true); setPaymentStep('method'); }}
              disabled={tripTotal === 0}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FF8C00] py-4 text-white shadow-[0_12px_24px_-12px_rgba(255,140,0,0.9)] active:scale-[0.98] disabled:bg-gray-300 disabled:shadow-none"
            >
              <CreditCard className="h-5 w-5" />
              {tripTotal === 0 ? 'Rien à payer' : `Payer ${tripTotal.toLocaleString('fr-FR')} FCFA`}
            </button>
          </BottomBar>
        </motion.div>
      )}

      {/* Activity Picker Modal */}
      <AnimatePresence>
        {showActivityPicker && activityType && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-end"
            onClick={closePicker}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="mx-auto flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#FFF6EB]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-3 border-b border-orange-100 bg-white px-6 pb-4 pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-gray-500">
                      Jour {currentDay?.dayNumber} · {currentDay?.city || 'ville libre'}
                    </p>
                    <h3 className="text-lg text-gray-900">Choisir {pickerDef?.picker}</h3>
                  </div>
                  <button onClick={closePicker} aria-label="Fermer" className="rounded-full p-2 hover:bg-gray-100">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="search"
                    value={pickerQuery}
                    onChange={e => setPickerQuery(e.target.value)}
                    placeholder="Rechercher (nom, plat, quartier…)"
                    className="w-full rounded-xl bg-[#FFF6EB] py-2.5 pl-10 pr-3 text-sm ring-1 ring-orange-200 focus:outline-none focus:ring-2 focus:ring-[#FF8C00]"
                  />
                </div>
                {currentDay?.city && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPickerAllCities(false)}
                      className={`rounded-full px-3 py-1 text-xs ${!pickerAllCities ? 'bg-[#FF8C00] text-white' : 'bg-white text-gray-700 ring-1 ring-orange-200'}`}
                    >
                      {currentDay.city}
                    </button>
                    <button
                      onClick={() => setPickerAllCities(true)}
                      className={`rounded-full px-3 py-1 text-xs ${pickerAllCities ? 'bg-[#FF8C00] text-white' : 'bg-white text-gray-700 ring-1 ring-orange-200'}`}
                    >
                      Toutes les villes
                    </button>
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto px-6 py-4">
                {pickerItems.length === 0 ? (
                  <div className="py-8 text-center">
                    <p className="mb-3 text-gray-500">
                      {pickerQuery
                        ? `Aucun résultat pour « ${pickerQuery} ».`
                        : `Rien de ce type à ${currentDay?.city} pour l'instant.`}
                    </p>
                    {!pickerAllCities && currentDay?.city && (
                      <button onClick={() => setPickerAllCities(true)} className="rounded-lg bg-[#FF8C00] px-4 py-2 text-sm text-white">
                        Voir toutes les villes
                      </button>
                    )}
                  </div>
                ) : (
                  pickerItems.map(item => {
                    const duringTrip = item.month && tripMonths.has(item.month);
                    return (
                      <button
                        key={item.id}
                        onClick={() => addActivityToDay(item)}
                        className="flex w-full items-center gap-3 rounded-xl bg-white p-3 text-left ring-1 ring-orange-100 transition-all hover:ring-[#FF8C00]/40"
                      >
                        <img src={item.image} alt={item.name} loading="lazy" className="h-20 w-20 shrink-0 rounded-lg object-cover" />
                        <div className="min-w-0 flex-1">
                          <h4 className="mb-0.5 leading-snug text-gray-900">{item.name}</h4>
                          <p className="mb-1 flex items-center gap-1 text-xs text-gray-500">
                            <Star className="h-3 w-3 fill-[#FFB547] text-[#FFB547]" />
                            {item.rating.toFixed(1)} · {item.city}
                            {item.subCategory === 'Maquis' ? ' · Référencé' : ''}
                          </p>
                          {item.date && (
                            <p className={`mb-1 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] ${duringTrip ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                              <CalendarDays className="h-3 w-3" />
                              {item.date}{duringTrip ? ' · pendant votre voyage' : ''}
                            </p>
                          )}
                          <p className="line-clamp-1 text-xs text-gray-500">{item.description}</p>
                          <p className="mt-0.5 text-sm font-semibold text-[#E07000]">{formatPrice(item)}</p>
                        </div>
                        <Plus className="h-5 w-5 shrink-0 text-[#FF8C00]" />
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Payment Modal - Paiement global de l'itinéraire */}
      {showPaymentModal && paymentStep === 'method' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setShowPaymentModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#FF8C00] to-orange-600 text-white px-6 py-6 sticky top-0 z-10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl">{language === 'fr' ? 'Paiement de l\'itinéraire' : 'Itinerary payment'}</h2>
                <button onClick={() => setShowPaymentModal(false)} className="p-2 hover:bg-white/20 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="text-3xl font-bold">{calculateTotalPrice().toLocaleString()} FCFA</div>
              <div className="text-sm opacity-90">{language === 'fr' ? 'Total à payer' : 'Total to pay'}</div>
            </div>

            {/* Options de paiement */}
            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-600 mb-4">
                {language === 'fr' 
                  ? 'Choisissez votre méthode de paiement pour régler l\'intégralité de votre itinéraire'
                  : 'Choose your payment method to pay for your entire itinerary'}
              </p>

              {/* Carte virtuelle avec réduction */}
              <button
                onClick={() => {
                  setPaymentMethod('sublime');
                  setPaymentStep('details');
                }}
                className="w-full bg-gradient-to-r from-[#FF8C00] to-orange-600 text-white p-5 rounded-2xl hover:shadow-xl transition-all relative overflow-hidden"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-white/20 p-3 rounded-xl">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-semibold text-lg">Carte Tourisme VISA</div>
                    <div className="text-sm opacity-90">
                      {language === 'fr' ? 'Économisez 30 % avec votre carte virtuelle' : 'Save 30% with your virtual card'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/20">
                  <span className="text-sm line-through opacity-75">{calculateTotalPrice().toLocaleString()} FCFA</span>
                  <span className="text-2xl font-bold">{getFinalPrice().toLocaleString()} FCFA</span>
                </div>
              </button>

              {/* Carte bancaire standard */}
              <button
                onClick={() => {
                  setPaymentMethod('standard');
                  setPaymentStep('details');
                }}
                className="w-full bg-white border-2 border-gray-200 p-5 rounded-2xl hover:border-[#FF8C00] transition-all"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-gray-100 p-3 rounded-xl">
                    <CreditCard className="w-6 h-6 text-gray-700" />
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-semibold text-lg text-gray-800">
                      {language === 'fr' ? 'Carte bancaire' : 'Bank card'}
                    </div>
                    <div className="text-sm text-gray-500">
                      {language === 'fr' ? 'Carte de crédit ou débit' : 'Credit or debit card'}
                    </div>
                  </div>
                </div>
                <div className="text-right mt-3 pt-3 border-t border-gray-200">
                  <span className="text-2xl font-bold text-gray-800">{calculateTotalPrice().toLocaleString()} FCFA</span>
                </div>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Payment Modal - Détails de paiement */}
      {showPaymentModal && paymentStep === 'details' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setPaymentStep('method')}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="bg-gradient-to-r from-[#FF8C00] to-orange-600 text-white px-6 py-6 sticky top-0 z-10">
                <button 
                  onClick={() => setPaymentStep('method')}
                  className="mb-3 p-2 hover:bg-white/20 rounded-full inline-flex"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h2 className="text-xl mb-2">
                  {paymentMethod === 'sublime' 
                    ? (language === 'fr' ? `Carte ${BRAND_NAME}` : `${BRAND_NAME} card`)
                    : (language === 'fr' ? 'Carte bancaire' : 'Bank card')}
                </h2>
                <div className="text-3xl font-bold">{getFinalPrice().toLocaleString()} FCFA</div>
                <div className="text-sm opacity-90">{language === 'fr' ? 'Montant à payer' : 'Amount to pay'}</div>
                {paymentMethod === 'sublime' && (
                  <div className="text-sm opacity-90 mt-1">
                    <Sparkles className="mr-1 inline h-3.5 w-3.5 -translate-y-px" /> {language === 'fr' ? 'Économie de' : 'Savings of'} {(calculateTotalPrice() * 0.3).toLocaleString()} FCFA
                  </div>
                )}
              </div>

              <div className="p-6 space-y-4">
                {paymentMethod === 'sublime' ? (
                    // Formulaire de carte virtuelle
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm text-gray-600 mb-2">
                          {language === 'fr' ? 'Numéro de carte virtuelle' : 'Virtual card number'}
                        </label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                          placeholder="1234 5678 9012 3456"
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF8C00]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">
                            {language === 'fr' ? 'Expiration' : 'Expiry'}
                          </label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value.replace(/\D/g, '').slice(0, 4))}
                            placeholder="MM/AA"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF8C00]"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">CVV</label>
                          <input
                            type="text"
                            value={cardCVV}
                            onChange={(e) => setCardCVV(e.target.value.replace(/\D/g, '').slice(0, 3))}
                            placeholder="123"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF8C00]"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Standard Payment Form
                    <div className="space-y-4">
                      <div className="flex gap-2">
                        <button
                          className={`flex-1 px-4 py-3 border-2 ${
                            standardPaymentType === 'card'
                              ? 'border-[#FF8C00] bg-orange-50 text-[#FF8C00]'
                              : 'border-gray-200 text-gray-600 hover:border-[#FF8C00] hover:bg-orange-50 hover:text-[#FF8C00]'
                          } rounded-xl text-sm`}
                          onClick={() => setStandardPaymentType('card')}
                        >
                          {language === 'fr' ? 'Carte bancaire' : 'Bank card'}
                        </button>
                        <button
                          className={`flex-1 px-4 py-3 border-2 ${
                            standardPaymentType === 'mobile'
                              ? 'border-[#FF8C00] bg-orange-50 text-[#FF8C00]'
                              : 'border-gray-200 text-gray-600 hover:border-[#FF8C00] hover:bg-orange-50 hover:text-[#FF8C00]'
                          } rounded-xl text-sm`}
                          onClick={() => setStandardPaymentType('mobile')}
                        >
                          Mobile Money
                        </button>
                      </div>
                      {standardPaymentType === 'card' ? (
                        <>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              {language === 'fr' ? 'Numéro de carte' : 'Card number'}
                            </label>
                            <input
                              type="text"
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                              placeholder="1234 5678 9012 3456"
                              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF8C00]"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">
                                {language === 'fr' ? 'Expiration' : 'Expiry'}
                              </label>
                              <input
                                type="text"
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                placeholder="MM/AA"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF8C00]"
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">CVV</label>
                              <input
                                type="text"
                                value={cardCVV}
                                onChange={(e) => setCardCVV(e.target.value.replace(/\D/g, '').slice(0, 3))}
                                placeholder="123"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF8C00]"
                              />
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              {language === 'fr' ? 'Fournisseur Mobile Money' : 'Mobile Money provider'}
                            </label>
                            <select
                              value={mobileMoneyProvider || ''}
                              onChange={(e) => setMobileMoneyProvider(e.target.value as 'wave' | 'orange' | 'mtn' | 'moov')}
                              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF8C00]"
                            >
                              <option value="">{language === 'fr' ? 'Sélectionner un fournisseur' : 'Select a provider'}</option>
                              <option value="wave">Wave</option>
                              <option value="orange">Orange Money</option>
                              <option value="mtn">MTN Mobile Money</option>
                              <option value="moov">Moov Money</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              {language === 'fr' ? 'Numéro de téléphone' : 'Phone number'}
                            </label>
                            <input
                              type="text"
                              value={phoneNumber}
                              onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                              placeholder="+225 01 23 45 67 89"
                              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF8C00]"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  <button
                    onClick={processPayment}
                    disabled={
                      paymentMethod === 'sublime' 
                        ? (!cardNumber || !cardExpiry || !cardCVV)
                        : (standardPaymentType === 'card'
                            ? (!cardNumber || !cardExpiry || !cardCVV)
                            : (!mobileMoneyProvider || !phoneNumber)
                          )
                    }
                    className={`w-full py-4 rounded-xl font-semibold transition-all disabled:bg-gray-300 disabled:cursor-not-allowed ${
                      paymentMethod === 'sublime'
                        ? 'bg-gradient-to-r from-[#FF8C00] to-orange-600 text-white hover:shadow-xl'
                        : 'bg-gray-800 text-white hover:bg-gray-700'
                    }`}
                  >
                    {language === 'fr' ? `Payer ${getFinalPrice().toLocaleString()} FCFA` : `Pay ${getFinalPrice().toLocaleString()} FCFA`}
                  </button>

                  <p className="text-xs text-gray-500 text-center">
                    <Lock className="mr-1 inline h-3 w-3 -translate-y-px" /> {language === 'fr' ? 'Paiement 100% sécurisé' : '100% secure payment'}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

      {/* Payment Modal - Processing */}
      {showPaymentModal && paymentStep === 'processing' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-12 text-center">
              <div className="w-20 h-20 mx-auto mb-6 relative">
                <div className="w-20 h-20 border-4 border-[#FF8C00]/30 border-t-[#FF8C00] rounded-full animate-spin"></div>
              </div>
              <h3 className="text-xl text-gray-800 mb-2">
                {language === 'fr' ? 'Traitement en cours...' : 'Processing...'}
              </h3>
              <p className="text-sm text-gray-500">
                {language === 'fr' ? 'Veuillez patienter pendant que nous validons votre paiement' : 'Please wait while we validate your payment'}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}

    </div>
  );
}
