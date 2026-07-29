//=============================================================
// D:\aruna\apps\api\src\modules\inventory\dto\stock-out.dto.ts
//=============================================================

import { StockItemDto } from './stock-item.dto';

export class StockOutDto {
  warehouse_id: string;
  movement_reason: string;
  items: StockItemDto[];
  notes?: string;
}
