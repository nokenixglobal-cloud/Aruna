//===================================================================
//
//===================================================================
import type { CompanySettingsModuleId, SettingsModuleDefinition } from '../types/settings.types';

export const SETTINGS_MODULES: SettingsModuleDefinition[] = [
  {
    id: 'audit-log', title: 'Audit Log', icon: 'list.clipboard',
    description: 'Pantau aktivitas pengguna dan perubahan penting di perusahaan.',
    features: [
      { id: 'user-activity', title: 'Log Aktivitas Pengguna', description: 'Riwayat aksi pengguna di dalam company.', icon: 'person.crop.rectangle', details: ['Aktivitas akses dan penggunaan menu', 'Nama pengguna dan waktu aktivitas', 'Filter berdasarkan periode dan jenis aktivitas'] },
      { id: 'security', title: 'Log Keamanan & Akses', description: 'Login, akses ditolak, dan aktivitas mencurigakan.', icon: 'shield.lefthalf.filled', details: ['Percobaan login dan perubahan sesi', 'Akses ditolak dan aktivitas berisiko', 'Sumber perangkat atau jaringan jika tersedia'] },
      { id: 'data-changes', title: 'Log Perubahan Data', description: 'Perubahan data penting dan konfigurasi.', icon: 'square.stack.3d.up', details: ['Data sebelum dan sesudah perubahan', 'Aktor yang melakukan perubahan', 'Waktu dan konteks perubahan'] },
      { id: 'policy', title: 'Kebijakan & Retensi Audit', description: 'Aturan pencatatan dan masa simpan audit.', icon: 'calendar.badge.clock', details: ['Masa retensi catatan audit', 'Kategori aktivitas yang dicatat', 'Kebijakan audit perusahaan'] },
    ],
  },
  {
    id: 'format-dokumen', title: 'Format Dokumen', icon: 'doc.text',
    description: 'Pilih dan sesuaikan format dokumen yang digunakan perusahaan.',
    features: [
      { id: 'active-formats', title: 'Format Dokumen Aktif', description: 'Lihat format dokumen yang digunakan company.', icon: 'doc.text.magnifyingglass', details: ['Template dokumen perusahaan', 'Status aktif dan sumber template', 'Preview hasil dokumen'] },
      { id: 'template-setup', title: 'Atur / Pilih Format', description: 'Pilih template dasar dan gunakan sebagai format company.', icon: 'square.and.pencil', details: ['Pilih template dokumen yang tersedia', 'Terapkan sebagai format perusahaan', 'Sesuaikan header, footer, dan redaksi'] },
      { id: 'format-editor', title: 'Redaksi & Tampilan', description: 'Kelola susunan dan identitas pada dokumen.', icon: 'slider.horizontal.3', details: ['Header dan footer dokumen', 'Logo serta identitas perusahaan', 'Preview sebelum format diterapkan'] },
    ],
  },
  {
    id: 'keamanan', title: 'Keamanan', icon: 'shield',
    description: 'Kelola perlindungan akun, sesi, dan aturan akses perusahaan.',
    features: [
      { id: 'password', title: 'Password & Autentikasi', description: 'Kebijakan password dan autentikasi tambahan.', icon: 'key.horizontal', details: ['Panjang dan kompleksitas password', 'Masa berlaku password', 'Autentikasi tambahan jika tersedia'] },
      { id: 'sessions', title: 'Sesi & Perangkat', description: 'Sesi login aktif dan perangkat terhubung.', icon: 'iphone.gen3', details: ['Daftar sesi aktif', 'Perangkat yang terhubung', 'Tindakan mengakhiri sesi'] },
      { id: 'access-rules', title: 'Pembatasan Akses', description: 'Aturan akses berdasarkan konteks penggunaan.', icon: 'globe', details: ['Pembatasan akses jaringan atau lokasi', 'Aturan waktu akses', 'Cakupan anggota yang terdampak'] },
      { id: 'audit', title: 'Audit & Aktivitas', description: 'Akses cepat ke catatan aktivitas dan keamanan.', icon: 'doc.text.magnifyingglass', details: ['Aktivitas anggota company', 'Perubahan akses', 'Riwayat tindakan sensitif'] },
      { id: 'sensitive-access', title: 'Akses Sensitif', description: 'Kontrol tindakan berisiko tinggi.', icon: 'hand.raised.fill', details: ['Hapus dan ekspor data', 'Perubahan konfigurasi penting', 'Persetujuan tindakan sensitif'] },
    ],
  },
  {
    id: 'notifikasi', title: 'Notifikasi', icon: 'bell',
    description: 'Atur jenis pemberitahuan yang digunakan dalam operasional company.',
    features: [
      { id: 'approval', title: 'Approval & Aksi Sensitif', description: 'Persetujuan, revisi, dan tindakan penting.', icon: 'checkmark.shield', details: ['Pengajuan yang menunggu keputusan', 'Perubahan atau revisi penting', 'Kanal penerima notifikasi'] },
      { id: 'security', title: 'Keamanan & Akses', description: 'Login baru, akses ditolak, dan aktivitas keamanan.', icon: 'lock.shield', details: ['Login dari perangkat baru', 'Akses ditolak', 'Aktivitas mencurigakan'] },
      { id: 'document', title: 'Dokumen & Sistem', description: 'Perubahan template dan pembaruan sistem.', icon: 'doc.badge.gearshape', details: ['Perubahan format dan template', 'Dokumen yang membutuhkan tindakan', 'Pembaruan konfigurasi'] },
    ],
  },
  {
    id: 'system', title: 'Sistem', icon: 'gearshape',
    description: 'Preferensi lokal perusahaan, identitas, template, dan format angka.',
    features: [
      { id: 'preferences', title: 'Preferensi Perusahaan', description: 'Zona waktu, bahasa, dan format tanggal company.', icon: 'slider.horizontal.3', details: ['Zona waktu perusahaan', 'Bahasa tampilan', 'Format tanggal dan waktu'] },
      { id: 'branding', title: 'Branding Perusahaan', description: 'Logo dan warna identitas perusahaan.', icon: 'paintbrush.pointed', details: ['Logo perusahaan', 'Warna identitas', 'Pratinjau branding'] },
      { id: 'templates', title: 'Template Dokumen', description: 'Template administrasi dan dokumen operasional.', icon: 'doc.text', details: ['Dokumen transaksi', 'Administrasi dan SDM', 'Template company'] },
      { id: 'number-format', title: 'Format Angka & Mata Uang', description: 'Pemisah ribuan, desimal, mata uang, dan persen.', icon: 'number', details: ['Simbol dan format mata uang', 'Pemisah ribuan dan desimal', 'Format persentase'] },
    ],
  },
  {
    id: 'team-access', title: 'Pengguna & Akses', icon: 'person.2',
    description: 'Kelola akun anggota, role, jabatan, dan izin menu company maupun unit.',
    features: [],
  },
];

export function getSettingsModule(id: CompanySettingsModuleId) {
  return SETTINGS_MODULES.find((module) => module.id === id)!;
}
