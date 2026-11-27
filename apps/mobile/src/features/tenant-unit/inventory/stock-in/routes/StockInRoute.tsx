import { StockInCreateScreen } from '../screens/StockInCreateScreen';
import { StockInScreen } from '../screens/StockInScreen';
import type { StockInMode } from '../types/stock-in.types';

export function StockInRoute({ contextUuid, contextName, mode, create = false }: { contextUuid: string; contextName: string; mode: StockInMode; create?: boolean }) {
  return create
    ? <StockInCreateScreen contextUuid={contextUuid} contextName={contextName} mode={mode} />
    : <StockInScreen contextUuid={contextUuid} contextName={contextName} mode={mode} />;
}
