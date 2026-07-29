//===========================================================
// D:\aruna\apps\api\src\events\event\dto\create-event.dto.ts
//===========================================================

export class CreateEventDto {
  name: string;
  description?: string;
  banner_url?: string;
  province: string;
  city: string;
  location: string;
  start_date: Date;
  end_date: Date;
  category_id: string;
  capacity?: number;
  is_paid_event?: boolean;
}
