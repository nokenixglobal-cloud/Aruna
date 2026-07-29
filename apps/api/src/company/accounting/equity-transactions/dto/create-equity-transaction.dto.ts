//=================================================================================================
// D:\aruna\apps\api\src\company\accounting\equity-transaction\dto\create-equity-transaction.dto.ts
//=================================================================================================

import {
  IsUUID,
  IsNumber,
  IsOptional,
  IsString,
  IsIn,
  IsDateString,
  Min,
} from "class-validator";

export class CreateEquityTransactionDto {
  @IsUUID()
  cash_account_id: string;

  @IsNumber()
  @Min(1)
  amount: number;

  @IsIn([
    "OPENING_CAPITAL",      // Modal awal (semua jenis perusahaan)
    "CAPITAL_ADDITION",    // Tambahan modal (PT/CV)
    "OWNER_INVESTMENT",    // Investasi pemilik / shareholder
    "IURAN_POKOK",         // Koperasi
    "IURAN_WAJIB",         // Koperasi
    "IURAN_SUKARELA",      // Koperasi
    "SHU_DITAHAN",         // Koperasi
    "HIBAH",               // Hibah modal
    "MODAL_PENYERTAAN",    // Penyertaan modal
  ])
  source_type: string;

  @IsDateString()
  transaction_date: string;

  @IsOptional()
  @IsUUID()
  party_id?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
