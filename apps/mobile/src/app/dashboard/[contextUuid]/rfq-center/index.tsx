//================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\rfq-center\index.tsx
//================================================================
import { useLocalSearchParams } from 'expo-router';
import { RFQContextRoute } from '@/features/tenant-unit/rfq-center';
export default function RFQOverviewRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <RFQContextRoute contextUuid={contextUuid} section="overview" />; }
