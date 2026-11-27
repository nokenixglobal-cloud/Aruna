// Compatibility hook for the legacy standalone add page.
import useDashboard from '@/app/dashboard/_core/useDashboard';
import useCompanyCapital from './useCompanyCapital';

export default function useModalInvestasi() {
  const { company } = useDashboard();
  const capital = useCompanyCapital();
  return { ...capital, isKoperasi: company?.company_type?.toLowerCase() === 'koperasi' };
}
