//================================================================
// D:\aruna\apps\api\src\modules\inventory\dto\stock-import.dto.ts
//================================================================

export class StockImportDto {
  warehouse_id: string;
  type: 'IN' | 'OUT' | 'ADJUSTMENT';
}
