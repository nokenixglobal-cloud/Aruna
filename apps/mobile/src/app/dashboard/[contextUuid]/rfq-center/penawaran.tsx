//====================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\rfq-center\penawaran.tsx
//====================================================================
import { useLocalSearchParams } from 'expo-router';
import { RFQContextRoute } from '@/features/tenant-unit/rfq-center';
export default function RFQParticipationRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <RFQContextRoute contextUuid={contextUuid} section="penawaran" />; }
