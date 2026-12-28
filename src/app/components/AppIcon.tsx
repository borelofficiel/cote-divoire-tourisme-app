import type { LucideIcon } from 'lucide-react';

type Tone = 'solid' | 'soft' | 'glass';
type Size = 'sm' | 'md' | 'lg';

const SIZES: Record<Size, { box: string; icon: string; radius: string }> = {
  sm: { box: 'h-9 w-9', icon: 'h-[18px] w-[18px]', radius: 'rounded-[11px]' },
  md: { box: 'h-12 w-12', icon: 'h-[22px] w-[22px]', radius: 'rounded-[15px]' },
  lg: { box: 'h-14 w-14', icon: 'h-[26px] w-[26px]', radius: 'rounded-[18px]' },
};

/**
 * Icône de l'application : un pictogramme dans une tuile arrondie façon iOS,
 * même dessin partout (accueil, menu, réglages, services).
 */
export function AppIcon({ icon: Icon, tone = 'soft', size = 'md', className = '' }: {
  icon: LucideIcon; tone?: Tone; size?: Size; className?: string;
}) {
  const s = SIZES[size];
  const look =
    tone === 'solid'
      ? 'bg-gradient-to-br from-[#FFA53A] via-[#FF8C00] to-[#E86A00] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_18px_-10px_rgba(232,106,0,0.9)]'
      : tone === 'glass'
        ? 'bg-white/20 text-white ring-1 ring-white/30 backdrop-blur-md'
        : 'bg-orange-50 text-[#E87800] ring-1 ring-orange-100';
  return (
    <span aria-hidden className={`relative inline-grid shrink-0 place-items-center ${s.box} ${s.radius} ${look} ${className}`}>
      <Icon className={s.icon} strokeWidth={2.1} />
    </span>
  );
}
