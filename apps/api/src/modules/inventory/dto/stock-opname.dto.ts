//================================================================
// D:\aruna\apps\api\src\modules\inventory\dto\stock-opname.dto.ts
//================================================================

export class StockOpnameItemDto {
  product_id: string;
  variant_id?: string;
  system_qty: number;
  physical_qty: number;
}

export class StockOpnameDto {
  warehouse_id: string;
  finalize: boolean;
  items: StockOpnameItemDto[];
}
