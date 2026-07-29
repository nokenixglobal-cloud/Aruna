//=================================================================
// D:\aruna\apps\api\src\modules\inventory\dto\stock-history.dto.ts
//=================================================================

export class StockHistoryQueryDto {
  product_id?: string;
  variant_id?: string;
  warehouse_id?: string;
  movement_direction?: 'IN' | 'OUT';
  from_date?: string;
  to_date?: string;
}
