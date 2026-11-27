import type { ApprovalDomainSection, ApprovalRequest } from '../types/approval.types';

const ENTITY_LABELS: Record<string, string> = {
  company_manpower: 'Data karyawan', manpower: 'Data karyawan',
  company_mutasi: 'Mutasi karyawan', mutasi: 'Mutasi karyawan', 'mutasi-karyawan': 'Mutasi karyawan',
  jabatan: 'Jabatan', struktur_posisi: 'Struktur posisi', 'struktur-posisi': 'Struktur posisi',
  employee_request: 'Pengajuan karyawan', anggota_mutasi: 'Mutasi anggota',
  team_access: 'Perubahan Akses Tim',
  setup_draft: 'Pengaturan company', tenant_onboarding_request: 'Registrasi tenant',
};

export function approvalEntityLabel(entityType: string) {
  const key = String(entityType || '').trim().toLowerCase();
  return ENTITY_LABELS[key] || key.replace(/[_/-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()) || 'Pengajuan approval';
}

export function approvalRequestTitle(request: ApprovalRequest) {
  const metadata = request.metadata || {};
  return String(request.entity_name || metadata.entity_name || metadata.nama || metadata.store_name || approvalEntityLabel(request.entity_type));
}

function humanDate(value: unknown, includeTime = false): string {
  if (!value) return '-';
  const parsed = new Date(String(value));
  if (Number.isNaN(parsed.getTime())) return String(value);
  return parsed.toLocaleString('id-ID', includeTime ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' });
}

function value(data: Record<string, any>, key: string, fallback?: unknown) {
  return data[key] ?? fallback ?? '-';
}

function formatTeamAccessPermissions(value: any): string {
  if (Array.isArray(value)) return value.length ? `Company: ${value.join(', ')}` : 'Tidak ada izin menu';
  const company = Array.isArray(value?.company) ? value.company : [];
  const units = Array.isArray(value?.units) ? value.units : [];
  const lines = company.length ? [`Company: ${company.join(', ')}`] : [];
  for (const unit of units) {
    const keys = Array.isArray(unit?.permission_keys) ? unit.permission_keys : [];
    if (keys.length) lines.push(`${unit.unit_name || unit.unit_id}: ${keys.join(', ')}`);
  }
  return lines.join('\n') || 'Tidak ada izin menu';
}

export function approvalDomainSections(entityType: string, data: Record<string, any> | null, approvalStatus?: string): ApprovalDomainSection[] {
  if (!data) return [];
  const key = String(entityType || '').trim().toLowerCase();
  const sections: ApprovalDomainSection[] = [];

  if (['manpower', 'company_manpower', 'company-manpower', 'hr-payroll/manpower'].includes(key)) {
    sections.push(
      { title: 'Data Utama', fields: [
        { label: 'Nama', value: value(data, 'nama') }, { label: 'Email', value: value(data, 'email') },
        { label: 'No. HP', value: value(data, 'no_hp') }, { label: 'Alamat', value: value(data, 'alamat') }, { label: 'Status', value: value(data, 'status') },
      ] },
      { title: 'Data Identitas', fields: [
        { label: 'NIK', value: value(data, 'nik') }, { label: 'NPWP', value: value(data, 'npwp') },
        { label: 'Tempat lahir', value: value(data, 'tempat_lahir') }, { label: 'Tanggal lahir', value: humanDate(data.tanggal_lahir) },
      ] },
      { title: 'Kompetensi', fields: [
        { label: 'Pendidikan', value: value(data, 'pendidikan') }, { label: 'Keahlian', value: value(data, 'keahlian') },
        { label: 'Pengalaman', value: `${data.pengalaman_tahun ?? 0} tahun` }, { label: 'Sertifikasi', value: value(data, 'sertifikasi') },
        { label: 'Nomor sertifikat', value: value(data, 'nomor_sertifikat') },
      ] },
      { title: 'Penempatan & Metadata', fields: [
        { label: 'Jabatan', value: value(data, 'jabatan_name') }, { label: 'Tipe penempatan', value: value(data, 'penempatan_type') },
        { label: 'Nama penempatan', value: value(data, 'penempatan_name') }, { label: 'Alasan penempatan', value: value(data, 'alasan_penempatan') },
        { label: 'Status aktif', value: value(data, 'is_active', data.status) }, { label: 'Dibuat', value: humanDate(data.created_at, true) },
        { label: 'Terakhir diperbarui', value: humanDate(data.updated_at, true) },
      ] },
    );
  } else if (key === 'team_access') {
    sections.push(
      { title: 'Pengguna & Jabatan', fields: [
        { label: 'Nama karyawan', value: value(data, 'manpower_name') },
        { label: 'Email', value: value(data, 'email') },
        { label: 'Jabatan', value: value(data, 'jabatan_name') },
        { label: 'Jenis perubahan', value: value(data, 'action') },
      ] },
      { title: 'Role & Izin yang Diminta', fields: [
        { label: 'Role Company', value: value(data, 'company_role_name') },
        { label: 'Izin menu', value: formatTeamAccessPermissions(data.permissions) },
        { label: 'Status permintaan', value: value(data, 'status', approvalStatus) },
      ] },
    );
  } else if (['company_mutasi', 'company-mutasi', 'mutasi', 'mutasi-karyawan'].includes(key)) {
    sections.push(
      { title: 'Data Karyawan', fields: [
        { label: 'Nama', value: value(data, 'nama') }, { label: 'Email', value: value(data, 'email') },
        { label: 'Jabatan saat ini', value: value(data, 'jabatan_lama_name') }, { label: 'Penempatan saat ini', value: value(data, 'penempatan_lama_name') },
      ] },
      { title: 'Data Mutasi', fields: [
        { label: 'Jabatan baru', value: value(data, 'jabatan_baru_name') }, { label: 'Penempatan baru', value: value(data, 'penempatan_baru_name') },
        { label: 'Alasan mutasi', value: value(data, 'alasan') }, { label: 'Status', value: value(data, 'status') },
      ] },
      { title: 'Metadata', fields: [
        { label: 'Diajukan', value: humanDate(data.created_at, true) }, { label: 'Terakhir diperbarui', value: humanDate(data.updated_at, true) },
      ] },
    );
  } else if (['jabatan', 'jabatan-struktur/jabatan'].includes(key)) {
    sections.push({ title: 'Detail Jabatan', fields: [
      { label: 'Nama jabatan', value: value(data, 'name') }, { label: 'Deskripsi', value: value(data, 'description') },
      { label: 'Status persetujuan', value: approvalStatus || value(data, 'status') },
    ] });
  } else if (['struktur_posisi', 'struktur-posisi', 'jabatan-struktur/struktur'].includes(key)) {
    sections.push(
      { title: 'Detail Struktur Posisi', fields: [
        { label: 'Jabatan', value: value(data, 'jabatan_name') }, { label: 'Level posisi', value: value(data, 'level_posisi') },
        { label: 'Status approval', value: value(data, 'approval_status', approvalStatus) },
      ] },
      { title: 'Informasi Organisasi', fields: [
        { label: 'Company', value: value(data, 'company_name') }, { label: 'Unit usaha', value: value(data, 'unit_usaha') },
        { label: 'Parent ID', value: value(data, 'parent_id') }, { label: 'Dibuat', value: humanDate(data.created_at, true) },
      ] },
    );
  } else if (['employee_request', 'employee-request', 'employee/requests'].includes(key)) {
    const requestType = data.request_type === 'OVERTIME' ? 'Lembur' : data.request_type === 'IZIN' ? 'Izin' : 'Cuti';
    sections.push({ title: 'Detail Pengajuan Karyawan', fields: [
      { label: 'Nama karyawan', value: value(data, 'nama') }, { label: 'Jenis pengajuan', value: requestType },
      { label: 'Tanggal', value: humanDate(data.request_date) }, { label: 'Alasan', value: value(data, 'reason') },
      { label: 'Status', value: value(data, 'status', approvalStatus) },
    ] });
  } else if (['anggota_mutasi', 'anggota-mutasi'].includes(key)) {
    sections.push({ title: 'Detail Mutasi Anggota', fields: [
      { label: 'Nama', value: value(data.anggota || {}, 'nama') }, { label: 'Nomor anggota', value: value(data.anggota || {}, 'nomor_anggota') },
      { label: 'Status sebelumnya', value: value(data, 'status_sebelum') }, { label: 'Status terbaru', value: value(data, 'status_sesudah') },
    ] });
  }

  return sections;
}

export function formatApprovalValue(input: unknown): string {
  if (input === null || input === undefined || input === '') return '-';
  if (typeof input === 'boolean') return input ? 'Ya' : 'Tidak';
  if (Array.isArray(input)) return input.map(formatApprovalValue).join(', ');
  if (typeof input === 'object') return JSON.stringify(input);
  return String(input);
}

export function formatApprovalDate(input?: string | null, includeTime = false) {
  if (!input) return '—';
  const date = new Date(input);
  return Number.isNaN(date.getTime()) ? String(input) : date.toLocaleString('id-ID', includeTime ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' });
}

export function approvalStatusLabel(status: string) {
  const key = String(status || '').toUpperCase();
  return key === 'PENDING' ? 'Menunggu' : key === 'APPROVED' ? 'Disetujui' : key === 'REJECTED' ? 'Ditolak' : key === 'CANCELLED' || key === 'CANCELED' ? 'Dibatalkan' : key || '—';
}
