//===========================================================================
// D:\aruna\apps\api\src\assets\asset-disposals\dto\create-asset-disposal.dto.ts
//===========================================================================

export class CreateAssetDisposalDto {
  asset_id: string;
  tanggal_pengajuan: string;
  alasan?: string;
  nilai_buku?: number;
  nilai_sisa?: number;
}