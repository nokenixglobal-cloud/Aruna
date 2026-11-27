//===========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\rfq-center\pantauan-progres.tsx
//===========================================================================
import { useLocalSearchParams } from 'expo-router';
import { RFQContextRoute } from '@/features/tenant-unit/rfq-center';
export default function RFQProgressRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <RFQContextRoute contextUuid={contextUuid} section="pantauan-progres" />; }
