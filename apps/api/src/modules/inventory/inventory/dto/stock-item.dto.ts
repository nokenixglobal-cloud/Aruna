//==============================================================
// apps\api\src\modules\inventory\inventory\dto\stock-item.dto.ts
//==============================================================

export class StockItemDto {
  product_id: string;
  variant_id?: string;
  qty: number;
  cost_per_unit?: number;
}
