//====================================================================================
// apps\api\src\modules\inventory\stock-import-logs\dto\create-stock-import-log.dto.ts
//====================================================================================

import {
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from "class-validator";

import { Type } from "class-transformer";

export class CreateStockImportLogDto {
  @IsOptional()
  @IsUUID()
  tenant_id?: string;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string;

  @IsUUID()
  warehouse_id: string;

  @IsOptional()
  @IsString()
  file_name?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  total_rows?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  success_rows?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  failed_rows?: number;

  @IsOptional()
  @IsUUID()
  imported_by?: string;
}
