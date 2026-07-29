//===========================================================================
// D:\aruna\apps\api\src\assets\asset-disposals\dto\update-asset-disposal.dto.ts
//===========================================================================

export class UpdateAssetDisposalDto {
  tanggal_eksekusi?: string;
  status?: "approved" | "rejected" | "executed";
}