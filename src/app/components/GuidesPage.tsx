import { ProDirectory } from './ProDirectory';

interface GuidesPageProps {
  language: 'fr' | 'en' | 'ar';
  onBack: () => void;
  onNavigate: (page: string, data?: any) => void;
  onOpenMenu: () => void;
}

export function GuidesPage(props: GuidesPageProps) {
  return <ProDirectory kind="guide" {...props} />;
}
