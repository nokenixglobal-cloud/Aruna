//======================================================
// apps\web\shared\base-features\modal-investasi\index.ts
//======================================================

export {
  default,
} from "./screens/ModalInvestasiRouter";

export {
  default as TambahModalInvestasiPage,
} from "./components/TambahModalInvestasiPage";

export type {
  EquityItem,
  EquitySourceType,
  ModalInvestasiOption,
  ModalInvestasiFormData,
  ModalInvestasiSourceType,
} from "./types/modal-investasi.types";

export type {
  CompanyCapitalFormData,
  CompanyCapitalSourceType,
  CreateCompanyCapitalPayload,
} from './types/company-capital.types';

export type {
  CooperativeEquityTotals,
  CooperativeEquityTransaction,
} from './types/cooperative-equity.types';
