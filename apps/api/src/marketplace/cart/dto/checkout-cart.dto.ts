//======================================================
//apps\api\src\marketplace\cart\dto\checkout-cart.dto.ts
//======================================================
import { IsArray, IsEmail, IsOptional, IsString, IsUUID, MinLength, Matches, ValidateNested } from "class-validator";
import { Type } from "class-transformer";

class CheckoutShippingDto {
  @IsString() courier_code: string;
  @IsOptional() @IsString() courier_name?: string;
  @IsString() service_code: string;
  @IsOptional() @IsString() service_name?: string;
}

export class CheckoutCartDto {
  @IsOptional()
  @IsUUID()
  cart_id?: string;

  @IsOptional()
  @IsArray()
  @IsUUID("all", { each: true })
  item_ids?: string[];

  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @MinLength(6)
  phone: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsString()
  @MinLength(8)
  address: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{5}$/)
  destination_postal_code?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CheckoutShippingDto)
  shipping?: CheckoutShippingDto;
}
