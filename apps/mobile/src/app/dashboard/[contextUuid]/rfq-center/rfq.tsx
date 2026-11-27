//==============================================================
//apps\mobile\src\app\dashboard\[contextUuid]\rfq-center\rfq.tsx
//==============================================================
import { useLocalSearchParams } from 'expo-router';
import { RFQContextRoute } from '@/features/tenant-unit/rfq-center';
export default function RFQManagementRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <RFQContextRoute contextUuid={contextUuid} section="rfq" />; }
