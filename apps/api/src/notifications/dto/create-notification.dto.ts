//==============================================================
// D:\aruna\apps\api\src\notifications\dto\create-notification.dto.ts
//==============================================================

export class CreateNotificationDto {
  user_id: string;
  tenant_id?: string;
  title: string;
  message: string;
  type: string;
  ref_id?: string;
  ref_type?: string;
  url?: string;
}
