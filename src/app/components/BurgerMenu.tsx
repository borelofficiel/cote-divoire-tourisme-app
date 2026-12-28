import { motion, AnimatePresence } from 'motion/react';
import { X, Map, Compass, Route, PartyPopper, UtensilsCrossed, CalendarCheck, Wrench, Heart, Settings, HelpCircle, Shield, FileText, Camera, MapPinned, LocateFixed, Flag, NotebookPen, Plane, ChevronRight } from 'lucide-react';
import { AppIcon } from './AppIcon';
import { BrandLogo } from './BrandLogo';

interface BurgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (page: string) => void;
  language: 'fr' | 'en' | 'de' | 'es';
}

const menuSections = [
  {
    title: { fr: 'Découvrir', en: 'Discover', de: 'Entdecken', es: 'Descubrir' },
    items: [
      { icon: Map, labelFr: 'Destinations', labelEn: 'Destinations', labelDe: 'Ziele', labelEs: 'Destinos', page: 'destinations' },
      { icon: MapPinned, labelFr: 'Les 33 régions', labelEn: 'The 33 regions', labelDe: 'Regionen', labelEs: 'Regiones', page: 'regions' },
      { icon: LocateFixed, labelFr: 'Carte interactive', labelEn: 'Interactive map', labelDe: 'Karte', labelEs: 'Mapa', page: 'around-me' },
      { icon: PartyPopper, labelFr: 'Festivals & événements', labelEn: 'Festivals & events', labelDe: 'Festivals', labelEs: 'Festivales', page: 'events' },
      { icon: UtensilsCrossed, labelFr: 'Maquis référencés', labelEn: 'Listed maquis', labelDe: 'Maquis', labelEs: 'Maquis', page: 'maquis' },
      { icon: Compass, labelFr: 'Expériences', labelEn: 'Experiences', labelDe: 'Erfahrungen', labelEs: 'Experiencias', page: 'experiences' },
      { icon: Route, labelFr: 'Itinéraires', labelEn: 'Itineraries', labelDe: 'Routen', labelEs: 'Itinerarios', page: 'itineraries' },
    ],
  },
  {
    title: { fr: 'Services', en: 'Services', de: 'Dienstleistungen', es: 'Servicios' },
    items: [
      { icon: Flag, labelFr: 'Trouver un guide', labelEn: 'Find a guide', labelDe: 'Reiseführer', labelEs: 'Guías', page: 'guides' },
      { icon: NotebookPen, labelFr: 'Travel planners', labelEn: 'Travel planners', labelDe: 'Reiseplaner', labelEs: 'Planificadores', page: 'planners' },
      { icon: Plane, labelFr: 'Agences de voyage', labelEn: 'Travel agencies', labelDe: 'Reisebüros', labelEs: 'Agencias', page: 'agencies' },
      { icon: CalendarCheck, labelFr: 'Réservation', labelEn: 'Booking', labelDe: 'Buchung', labelEs: 'Reserva', page: 'booking' },
      { icon: Wrench, labelFr: 'Outils pratiques', labelEn: 'Tools', labelDe: 'Werkzeuge', labelEs: 'Herramientas', page: 'tools' },
      { icon: Heart, labelFr: 'Mes favoris', labelEn: 'Favorites', labelDe: 'Favoriten', labelEs: 'Favoritos', page: 'profile' },
    ],
  },
  {
    title: { fr: 'Paramètres', en: 'Settings', de: 'Einstellungen', es: 'Configuración' },
    items: [
      { icon: Settings, labelFr: 'Paramètres', labelEn: 'Settings', labelDe: 'Einstellungen', labelEs: 'Configuración', page: 'settings' },
      { icon: HelpCircle, labelFr: 'Aide & Support', labelEn: 'Help & Support', labelDe: 'Hilfe & Support', labelEs: 'Ayuda & Soporte', page: 'help' },
      { icon: Shield, labelFr: 'Confidentialité', labelEn: 'Privacy', labelDe: 'Datenschutz', labelEs: 'Privacidad', page: 'privacy' },
      { icon: Camera, labelFr: 'Crédits photos', labelEn: 'Photo credits', labelDe: 'Bildnachweise', labelEs: 'Créditos de fotos', page: 'credits' },
      { icon: FileText, labelFr: 'Conditions d\'utilisation', labelEn: 'Terms', labelDe: 'Nutzungsbedingungen', labelEs: 'Términos', page: 'terms' },
    ],
  },
];

export function BurgerMenu({ isOpen, onClose, onNavigate, language }: BurgerMenuProps) {
  const handleNavigate = (page: string) => {
    onNavigate(page);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
          />

          {/* Menu Panel */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 bottom-0 w-80 bg-white z-50 shadow-2xl overflow-y-auto"
          >
            {/* Header */}
            <div className="bg-[#FF8C00] text-white p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl">Menu</h2>
                <button
                  onClick={onClose}
                  className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[#FF8C00] text-lg">
                  JD
                </div>
                <div>
                  <p className="text-sm opacity-90">Bienvenue,</p>
                  <p className="text-lg">John Doe</p>
                </div>
              </div>
            </div>

            {/* Menu Sections */}
            <div className="p-6">
              {menuSections.map((section, sectionIndex) => (
                <div key={sectionIndex} className="mb-6">
                  <h3 className="text-sm text-gray-500 mb-3 uppercase tracking-wide">
                    {language === 'fr' ? section.title.fr : language === 'en' ? section.title.en : language === 'de' ? section.title.de : section.title.es}
                  </h3>
                  <div className="space-y-1">
                    {section.items.map((item, itemIndex) => (
                      <motion.button
                        key={itemIndex}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: sectionIndex * 0.1 + itemIndex * 0.05 }}
                        onClick={() => handleNavigate(item.page)}
                        className="w-full flex items-center gap-3.5 px-2 py-2 rounded-2xl hover:bg-gray-50 transition-colors text-left group"
                      >
                        <AppIcon icon={item.icon} size="sm" />
                        <span className="flex-1 text-[15px] text-gray-800 group-hover:text-[#FF8C00] transition-colors">
                          {language === 'fr' ? item.labelFr : language === 'en' ? item.labelEn : language === 'de' ? item.labelDe : item.labelEs}
                        </span>
                        <ChevronRight className="h-4 w-4 text-gray-300 transition-transform group-hover:translate-x-0.5" />
                      </motion.button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200">
              <div className="text-center text-sm text-gray-500">
                <BrandLogo className="mx-auto w-32" variant="color" />
                <p className="text-xs mt-1">Version 1.0.0</p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
