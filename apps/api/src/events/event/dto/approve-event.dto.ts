//============================================================
// D:\aruna\apps\api\src\events\event\dto\approve-event.dto.ts
//============================================================

export class ApproveEventDto {
  approved: boolean; // true = approve, false = reject
  note?: string;     // alasan jika ditolak (opsional)
}
