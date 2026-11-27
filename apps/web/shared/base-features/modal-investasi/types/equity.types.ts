//======================================================
// apps\web\shared\base-features\modal-investasi\types\equity.types.ts
//======================================================

/* =====================================================
   SOURCE TYPE
===================================================== */

export type EquitySourceType =
  | "OPENING_CAPITAL"
  | "CAPITAL_ADDITION"
  | "OWNER_INVESTMENT"
  | "MEMBER_EQUITY"
  | "IURAN_POKOK"
  | "IURAN_WAJIB"
  | "IURAN_SUKARELA"
  | "SHU_DITAHAN"
  | "HIBAH"
  | "MODAL_PENYERTAAN";

/** @deprecated Use EquitySourceType for the shared transaction model. */
export type ModalInvestasiSourceType = EquitySourceType;

/* =====================================================
   OPTION
===================================================== */

export interface ModalInvestasiOption {
  label: string;
  value: string;
  [key: string]: unknown;
}

/* =====================================================
   EQUITY ITEM
===================================================== */

export interface EquityItem {
  id: string;

  partyId?: string;

  partyName?: string;

  partyType?:
    | "OWNER"
    | "INVESTOR"
    | "ANGGOTA";

  cashAccountId?: string;

  cashAccountName?: string;

  bankName?: string;

  accountHolderName?: string;

  cashAccountNumber?: string;

  sourceType: EquitySourceType;

  amountIn: number;

  transactionDate: string;

  description?: string;
  isReversed?: boolean;
  reversalDescription?: string;
  isLocked?: boolean;
}

/* =====================================================
   SUMMARY
===================================================== */

export interface ModalInvestasiSummaryData {
  totalModalAwal: number;

  totalInvestasi: number;

  totalInvestasiPemilik: number;

  totalSimpananPokok: number;

  totalSimpananWajib: number;

  totalSimpananSukarela: number;

  totalKeseluruhan: number;
}
