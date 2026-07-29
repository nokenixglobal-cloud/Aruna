//======================================================================
// D:\aruna\apps\api\src\modules\production\population\dto\population-query.dto.ts
//======================================================================

import {
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class PopulationQueryDto {
  @IsOptional()
  @IsString()
  keyword?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsUUID()
  warehouse_id?: string;

  @IsOptional()
  @IsString()
  from_date?: string;

  @IsOptional()
  @IsString()
  to_date?: string;
}