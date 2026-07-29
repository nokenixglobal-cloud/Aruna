//=========================================================================
// D:\aruna\apps\api\src\system\billing\payments\dto\create-payment.dto.ts
//=========================================================================

export class CreatePaymentDto {
  method: "QRIS" | "BANK";
  bankCode?: string;
}
