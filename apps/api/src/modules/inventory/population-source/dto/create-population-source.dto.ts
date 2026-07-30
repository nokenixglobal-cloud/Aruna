// ================================================
// apps\api\src\modules\inventory\population-source\dto\create-population-source.dto.ts
// ================================================
import {
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";

export class CreatePopulationSourceDto {
  @IsString()
  @MaxLength(50)
  code: string;

  @IsString()
  @MaxLength(150)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;
}