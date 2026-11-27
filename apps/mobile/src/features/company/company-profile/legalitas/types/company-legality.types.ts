//==========================================================================================
//apps\mobile\src\features\company\company-profile\legalitas\types\company-legality.types.ts
//==========================================================================================
export type CompanyLegality = { id: string; source_key?: 'npwp' | 'nib' | string | null; nama: string; nomor?: string | null; tanggal_terbit?: string | null; tanggal_berakhir?: string | null; instansi_penerbit?: string | null; nama_notaris?: string | null; kedudukan_notaris?: string | null; klasifikasi?: string | null; kualifikasi?: string | null; keterangan?: string | null; file_url?: string | null; status?: 'aktif' | 'warning' | 'expired' };
export type CompanyLegalityType = { id: string; name: string };
export type CompanyLegalityForm = { nama: string; nomor: string; tanggal_terbit: string; tanggal_berakhir: string; instansi_penerbit: string; nama_notaris: string; kedudukan_notaris: string; klasifikasi: string; kualifikasi: string; keterangan: string };
export const EMPTY_LEGALITY_FORM: CompanyLegalityForm = { nama: '', nomor: '', tanggal_terbit: '', tanggal_berakhir: '', instansi_penerbit: '', nama_notaris: '', kedudukan_notaris: '', klasifikasi: '', kualifikasi: '', keterangan: '' };
