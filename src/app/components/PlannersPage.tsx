import { ProDirectory } from './ProDirectory';

interface PlannersPageProps {
  language: 'fr' | 'en' | 'ar';
  onBack: () => void;
  onNavigate: (page: string, data?: any) => void;
  onOpenMenu: () => void;
}

export function PlannersPage(props: PlannersPageProps) {
  return <ProDirectory kind="planner" {...props} />;
}
