//==========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\rfq-center\penawaran-masuk.tsx
//==========================================================================
import { useLocalSearchParams } from 'expo-router';
import { RFQContextRoute } from '@/features/tenant-unit/rfq-center';
export default function IncomingOffersRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <RFQContextRoute contextUuid={contextUuid} section="penawaran-masuk" />; }
