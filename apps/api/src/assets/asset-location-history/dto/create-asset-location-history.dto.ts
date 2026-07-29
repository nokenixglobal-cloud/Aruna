//=========================================================================================
// D:\aruna\apps\api\src\assets\asset-location-history\dto\create-asset-location-history.dto.ts
//=========================================================================================


export class CreateAssetLocationHistoryDto {
  asset_id: string;
  location_id: string;
  tanggal_mulai: string;
  tanggal_selesai?: string;
  keterangan?: string;
}