import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from "class-validator";

export class CreateSystemTaxTypeDto {
  @IsString() @IsNotEmpty() @MaxLength(50)
  code: string;

  @IsString() @IsIn(["PPN", "PPh"])
  category: "PPN" | "PPh";

  @IsString() @IsNotEmpty() @MaxLength(50)
  type: string;

  @IsString() @IsNotEmpty() @MaxLength(150)
  name: string;

  @IsNumber({ maxDecimalPlaces: 4 }) @Min(0)
  rate: number;

  @IsOptional() @IsString()
  description?: string;

  @IsOptional() @IsBoolean()
  is_active?: boolean;
}

export class UpdateSystemTaxTypeDto {
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(50)
  code?: string;

  @IsOptional() @IsString() @IsIn(["PPN", "PPh"])
  category?: "PPN" | "PPh";

  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(50)
  type?: string;

  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(150)
  name?: string;

  @IsOptional() @IsNumber({ maxDecimalPlaces: 4 }) @Min(0)
  rate?: number;

  @IsOptional() @IsString()
  description?: string;

  @IsOptional() @IsBoolean()
  is_active?: boolean;
}
