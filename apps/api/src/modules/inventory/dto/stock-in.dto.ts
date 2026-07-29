//============================================================
// D:\aruna\apps\api\src\modules\inventory\dto\stock-in.dto.ts
//============================================================

import { StockItemDto } from './stock-item.dto';

export class StockInDto {
  warehouse_id: string;
  movement_reason: string;
  items: StockItemDto[];
  notes?: string;
}
