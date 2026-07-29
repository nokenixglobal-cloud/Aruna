//==============================================================
// D:\aruna\apps\api\src\modules\production\dto\production.dto.ts
//==============================================================

import {
  IsIn,
  IsOptional,
  IsString,
} from 'class-validator';

export class ProductionListDto {
  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  keyword?: string;
}

export class UpdateProductionStatusDto {
  @IsString()
  @IsIn([
    'queue',
    'process',
    'qc',
    'packing',
    'done',
    'completed',
  ])
  status: string;
}