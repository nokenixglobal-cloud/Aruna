export const OTHER_LEGALITY_OPTION = "__other__";

export const COMMON_COMPANY_LEGALITIES = [
  "NPWP",
  "NIB",
  "Akta Pendirian",
  "Akta Perubahan",
  "SK Pengesahan Badan Hukum",
  "SK/Penerimaan Pemberitahuan Perubahan",
  "Sertifikat Standar",
  "SBU (Sertifikat Badan Usaha)",
  "Izin Usaha/Operasional",
  "Persetujuan Lingkungan",
  "Sertifikat Halal",
  "Izin Edar BPOM",
  "SPP-IRT",
  "Dokumen Kepabeanan",
] as const;

export function isUniqueCompanyLegality(name?: string | null) {
  const normalized = name?.trim().toLocaleLowerCase('id-ID');
  return normalized === 'npwp' || normalized === 'nib';
}
