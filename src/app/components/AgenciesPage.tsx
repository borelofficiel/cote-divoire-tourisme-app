import { ProDirectory } from './ProDirectory';

interface AgenciesPageProps {
  language: 'fr' | 'en' | 'ar';
  onBack: () => void;
  onNavigate: (page: string, data?: any) => void;
  onOpenMenu: () => void;
}

export function AgenciesPage(props: AgenciesPageProps) {
  return <ProDirectory kind="agency" {...props} />;
}
