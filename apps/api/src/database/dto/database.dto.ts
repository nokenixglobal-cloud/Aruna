//=======================================================================
// D:\aruna\apps\api\src\modules\pengaturan\database\dto\database.dto.ts
//=======================================================================

export class UpdateBackupSettingsDto {
  auto_backup_enabled?: boolean;
  frequency?: string;       // daily / weekly
  retention_days?: number;
  updated_by?: string;
}

export class DeleteBackupDto {
  id: number;
}
