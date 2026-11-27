//=====================================================================
// apps/api/src/master/company-type/dto/create-company-type.dto.ts
//=====================================================================

import {
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";


export class CreateCompanyTypeDto {


  @IsString()
  @MaxLength(20)
  kode: string;


  @IsString()
  @MaxLength(100)
  nama: string;


  @IsOptional()
  @IsString()
  description?: string;


  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

}