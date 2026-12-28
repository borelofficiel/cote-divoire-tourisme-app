import { House, WalletCards, Route, CircleUserRound } from 'lucide-react';

interface BottomNavProps {
  active: 'home' | 'card' | 'trips' | 'profile';
  onNavigate: (page: string) => void;
  language: 'fr' | 'en' | 'de' | 'es' | 'ar';
}

const navItems = {
  home: {
    icon: House,
    labelFr: 'Accueil',
    labelEn: 'Home',
    labelAr: 'الرئيسية',
    labelDe: 'Start',
    labelEs: 'Inicio',
    page: 'home',
  },
  card: {
    icon: WalletCards,
    labelFr: 'Carte',
    labelEn: 'Card',
    labelAr: 'بطاقة',
    labelDe: 'Karte',
    labelEs: 'Tarjeta',
    page: 'virtual-card',
  },
  trips: {
    icon: Route,
    labelFr: 'Voyage',
    labelEn: 'Trips',
    labelAr: 'رحلات',
    labelDe: 'Reisen',
    labelEs: 'Viajes',
    page: 'itineraries',
  },
  profile: {
    icon: CircleUserRound,
    labelFr: 'Profil',
    labelEn: 'Profile',
    labelAr: 'حساب',
    labelDe: 'Profil',
    labelEs: 'Perfil',
    page: 'profile',
  },
};

export function BottomNav({ active, onNavigate, language }: BottomNavProps) {
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg border-t border-orange-100/80 bg-white/90 px-3 pt-2 backdrop-blur-xl shadow-[0_-8px_24px_-18px_rgba(120,50,0,0.45)]"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
    >
      <div className="flex items-center justify-around">
        {Object.entries(navItems).map(([key, item]) => {
          const isActive = active === key;
          const Icon = item.icon;
          const label = { fr: item.labelFr, en: item.labelEn, de: item.labelDe, es: item.labelEs, ar: item.labelAr }[language];

          return (
            <button
              key={key}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onNavigate(item.page)}
              className="group flex min-w-[64px] flex-col items-center gap-0.5 rounded-2xl py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
            >
              <span
                className={`grid h-8 w-14 place-items-center rounded-full transition-colors duration-300 ${
                  isActive ? 'bg-orange-50 text-[#FF8C00]' : 'text-gray-400 group-hover:text-gray-600'
                }`}
              >
                <Icon className="h-[22px] w-[22px]" strokeWidth={isActive ? 2.4 : 1.9} />
              </span>
              <span className={`text-[11px] transition-colors ${isActive ? 'font-semibold text-[#FF8C00]' : 'text-gray-500'}`}>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
