import { motion } from 'motion/react';
import { MapPin, Star, CalendarDays, ArrowUpRight, BadgeCheck } from 'lucide-react';
import { CatalogItem, formatPrice } from '../data/catalog';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface CatalogCardProps {
  item: CatalogItem;
  index?: number;
  showCity?: boolean;
  onOpen: (item: CatalogItem) => void;
}

/** Ouvre une fiche : réservation, ou page des agences/planners pour les prestations sur devis. */
export function openCatalogItem(
  onNavigate: (page: string, data?: any) => void,
  item: CatalogItem,
  fromPage: string,
) {
  if (item.price === null) {
    onNavigate(item.subCategory === 'Travel planners' ? 'planners' : 'agencies');
    return;
  }
  onNavigate('booking-detail', { item, fromPage, cityContext: item.city });
}

export function CatalogCard({ item, index = 0, showCity = true, onOpen }: CatalogCardProps) {
  const quote = item.price === null;
  const free = item.price === 0;
  const action = quote ? 'Contacter' : free ? 'Voir' : 'Réserver';
  return (
    <motion.button
      type="button"
      onClick={() => onOpen(item)}
      aria-label={`${item.name}, ${item.subCategory} à ${item.city}. ${formatPrice(item)}. ${action}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 8) * 0.04, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="group flex w-full gap-3 rounded-[22px] bg-white p-2 text-left shadow-[0_1px_2px_rgba(120,50,0,0.06),0_10px_28px_-16px_rgba(120,50,0,0.35)] ring-1 ring-orange-100/80 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_2px_4px_rgba(120,50,0,0.06),0_18px_36px_-18px_rgba(120,50,0,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00] active:scale-[0.99]"
    >
      {/* Visuel */}
      <div className="relative w-[7.5rem] shrink-0 self-stretch overflow-hidden rounded-2xl sm:w-36">
        <ImageWithFallback
          src={item.image}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-gray-900 shadow-sm">
          <Star className="h-3 w-3 fill-[#FF8C00] text-[#FF8C00]" />
          {item.rating.toFixed(1)}
        </span>
        {item.subCategory === 'Maquis' && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#FF8C00] px-2 py-0.5 text-[10px] font-medium text-white shadow-sm">
            <BadgeCheck className="h-3 w-3" /> Référencé
          </span>
        )}
      </div>

      {/* Texte */}
      <div className="flex min-h-[8.5rem] min-w-0 flex-1 flex-col py-1.5 pr-1.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#E07000]">
          {item.subCategory}
          {item.stars && item.category === 'Hébergements' ? ` · ${'★'.repeat(item.stars)}` : ''}
        </p>
        <h4 className="mt-0.5 line-clamp-2 text-[17px] font-semibold leading-snug tracking-[-0.01em] text-gray-900">{item.name}</h4>
        {showCity && (
          <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
            <MapPin className="h-3 w-3 shrink-0 text-[#FF8C00]" />
            <span className="truncate">{item.address}</span>
          </p>
        )}
        {item.date && (
          <p className="mt-1.5 inline-flex w-fit items-center gap-1 rounded-md bg-orange-50 px-2 py-0.5 text-xs font-medium text-[#C25E00]">
            <CalendarDays className="h-3 w-3" />
            {item.date}
          </p>
        )}
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-gray-500">{item.description}</p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
          <span className="min-w-0">
            {!quote && !free && <span className="block text-[10px] uppercase tracking-wide text-gray-400">À partir de</span>}
            <span className="block truncate text-[15px] font-semibold text-gray-900">{formatPrice(item)}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-[#E07000]">
            {action}
            <span className="grid size-8 place-items-center rounded-full bg-[#FF8C00] text-white shadow-[0_6px_14px_-6px_rgba(255,140,0,0.9)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </span>
        </div>
      </div>
    </motion.button>
  );
}
