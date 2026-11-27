export type CompanyLegalitas = {
  id: string;
  company_id: string;
  source_key?: "npwp" | "nib" | string | null;
  nama: string;
  nomor?: string | null;
  tanggal_terbit?: string | null;
  tanggal_berakhir?: string | null;
  instansi_penerbit?: string | null;
  nama_notaris?: string | null;
  kedudukan_notaris?: string | null;
  klasifikasi?: string | null;
  kualifikasi?: string | null;
  keterangan?: string | null;
  file_url?: string | null;
  created_at?: string;
  status?: "aktif" | "warning" | "expired" | "no_expiry";
};

export type CompanyLegalitasForm = {
  nama: string;
  nomor: string;
  tanggal_terbit: string;
  tanggal_berakhir: string;
  instansi_penerbit: string;
  nama_notaris: string;
  kedudukan_notaris: string;
  klasifikasi: string;
  kualifikasi: string;
  keterangan: string;
  file_url?: string;
};

export const EMPTY_COMPANY_LEGALITAS_FORM: CompanyLegalitasForm = {
  nama: "",
  nomor: "",
  tanggal_terbit: "",
  tanggal_berakhir: "",
  instansi_penerbit: "",
  nama_notaris: "",
  kedudukan_notaris: "",
  klasifikasi: "",
  kualifikasi: "",
  keterangan: "",
  file_url: "",
};
