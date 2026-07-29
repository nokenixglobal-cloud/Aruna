//====================================================================
// D:\aruna\apps\api\src\modules\inventory\dto\stock-adjustment.dto.ts
//====================================================================

export class StockAdjustmentItemDto {
  product_id: string;
  variant_id?: string;
  qty_before: number;
  qty_after: number;
}

export class StockAdjustmentDto {
  warehouse_id: string;
  reason: string;
  items: StockAdjustmentItemDto[];
}
