// ====================================================================
// D:\aruna\apps\api\src\sales\sales.transactions\dto\payment.dto.ts
// ====================================================================

import {
  IsNumber,
  IsString,
  IsIn,
} from 'class-validator';

export class PaymentDto {
  @IsString()
  method: string;

  @IsIn(['full', 'dp'])
  payMode: 'full' | 'dp';

  @IsNumber()
  paid: number;

  @IsNumber()
  total: number;

  @IsNumber()
  remaining: number;
}