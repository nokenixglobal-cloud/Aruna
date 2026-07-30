// ====================================
// apps\web\constants\bentukCompany.ts
// ====================================

export const BENTUK_COMPANY_MASTER = [
  {
    kode: "PT",
    nama: "PT",
    label: "PT",
    kategori: "badan_hukum",
  },
  {
    kode: "CV",
    nama: "CV",
    label: "CV",
    kategori: "non_badan_hukum",
  },
  {
    kode: "UD",
    nama: "UD",
    label: "UD",
    kategori: "non_badan_hukum",
  },
  {
    kode: "Firma",
    nama: "Firma",
    label: "Firma",
    kategori: "non_badan_hukum",
  },
  {
    kode: "Koperasi",
    nama: "Koperasi",
    label: "Koperasi",
    kategori: "badan_hukum",
  },
  {
    kode: "Yayasan",
    nama: "Yayasan",
    label: "Yayasan",
    kategori: "badan_hukum",
  },
  {
    kode: "UMKM",
    nama: "UMKM",
    label: "UMKM",
    kategori: "perorangan_usaha",
  },
  {
    kode: "Perorangan",
    nama: "Perorangan",
    label: "Perorangan",
    kategori: "perorangan_usaha",
  },
  {
    kode: "Organisasi",
    nama: "Organisasi",
    label: "Organisasi",
    kategori: "non_profit",
  },
  {
    kode: "Instansi",
    nama: "Instansi",
    label: "Pemerintahan",
    kategori: "publik",
  },
] as const;

export type BentukCompanyKode =
  typeof BENTUK_COMPANY_MASTER[number]["kode"];
