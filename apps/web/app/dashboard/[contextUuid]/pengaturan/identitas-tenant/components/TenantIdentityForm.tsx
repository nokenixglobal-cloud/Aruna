//========================================================================================
// apps\web\app\dashboard\[contextUuid]\pengaturan\identitas-tenant\components\TenantIdentityForm.tsx
//========================================================================================

"use client";
import { BriefcaseBusiness, Building2, Clock3, Mail, Phone, Tag } from "lucide-react";
import SectionTitle from "@/components/ui/common/SectionTitle";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TenantPickupLocation from "./TenantPickupLocation";
import type { TenantIdentityFormValues } from "../types/tenantIdentity.types";
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
type Props = { value: TenantIdentityFormValues; onChange: <K extends keyof TenantIdentityFormValues>(key: K, value: TenantIdentityFormValues[K]) => void };

export default function TenantIdentityForm({ value, onChange }: Props) {
  return (
    <div className="space-y-5">
      <section className="space-y-5 rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] p-5 sm:p-7">
        <SectionTitle title="Informasi usaha" description="Informasi yang ditampilkan pada profil tenant." />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Nama toko" placeholder="Masukkan nama toko" value={value.name || ""} iconLeft={<Building2 size={17} />} onChange={(v: string) => onChange("name", v)} />
          <TextInput label="Bidang usaha" value={value.sector_name || "Bidang usaha dari setup awal"} iconLeft={<BriefcaseBusiness size={17} />} disabled readOnly helperText="Bidang usaha ditetapkan saat pendaftaran dan tidak dapat diubah." />
          <TextInput label="Tagline" placeholder="Contoh: Produk lokal berkualitas" value={value.tagline || ""} iconLeft={<Tag size={17} />} onChange={(v: string) => onChange("tagline", v)} />
          <TextInput label="No. HP toko" placeholder="Nomor HP akun" value={value.telepon || ""} helperText="Diisi dari nomor HP akun. Ubah bila kontak toko berbeda." iconLeft={<Phone size={17} />} onChange={(v: string) => onChange("telepon", v)} />
          <TextInput label="Email toko" type="email" placeholder="Email akun" value={value.email || ""} helperText="Diisi dari email akun. Ubah bila kontak toko berbeda." iconLeft={<Mail size={17} />} onChange={(v: string) => onChange("email", v)} />
          <div className="grid min-w-0 grid-cols-2 gap-3">
            <TextInput label="Jam buka" type="time" placeholder="Pilih jam buka" value={value.jam_buka || ""} iconLeft={<Clock3 size={17} />} onChange={(v: string) => onChange("jam_buka", v)} />
            <TextInput label="Jam tutup" type="time" placeholder="Pilih jam tutup" value={value.jam_tutup || ""} iconLeft={<Clock3 size={17} />} onChange={(v: string) => onChange("jam_tutup", v)} />
          </div>
        </div>
        <TextAreaInput label="Deskripsi usaha" rows={2} value={value.description || ""} onChange={(v: string) => onChange("description", v)} />
      </section>

      <section className="space-y-5 rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] p-5 sm:p-7">
        <SectionTitle title="Alamat usaha" description="Lengkapi alamat dan wilayah agar pelanggan serta kurir mudah menemukan lokasi." />
        <TextAreaInput label="Alamat detail" rows={2} value={value.alamat_detail || ""} onChange={(v: string) => onChange("alamat_detail", v)} />

        <div className="grid gap-4 sm:grid-cols-2">
          <SearchableSelect label="Provinsi" placeholder="Pilih provinsi" searchPlaceholder="Cari provinsi..." emptyMessage="Provinsi tidak ditemukan" fetchUrl={`${API}/wilayah/provinsi`} valueKey="id" labelKey="name" value={value.provinsi_id || ""} onChange={(selected, item) => { onChange("provinsi_id", selected || null); onChange("provinsi_name", item?.name || ""); onChange("kabupaten_id", null); onChange("kabupaten_name", ""); onChange("kecamatan_id", null); onChange("kecamatan_name", ""); onChange("desa_id", null); onChange("desa_name", ""); }} />
          <SearchableSelect label="Kabupaten / Kota" placeholder="Pilih kabupaten/kota" searchPlaceholder="Cari kabupaten/kota..." emptyMessage="Kabupaten/kota tidak ditemukan" disabled={!value.provinsi_id} fetchUrl={value.provinsi_id ? `${API}/wilayah/kabupaten?provinsi_id=${value.provinsi_id}` : undefined} valueKey="id" labelKey="name" value={value.kabupaten_id || ""} onChange={(selected, item) => { onChange("kabupaten_id", selected || null); onChange("kabupaten_name", item?.name || ""); onChange("kecamatan_id", null); onChange("kecamatan_name", ""); onChange("desa_id", null); onChange("desa_name", ""); }} />
          <SearchableSelect label="Kecamatan" placeholder="Pilih kecamatan" searchPlaceholder="Cari kecamatan..." emptyMessage="Kecamatan tidak ditemukan" disabled={!value.kabupaten_id} fetchUrl={value.kabupaten_id ? `${API}/wilayah/kecamatan?kabupaten_id=${value.kabupaten_id}` : undefined} valueKey="id" labelKey="name" value={value.kecamatan_id || ""} onChange={(selected, item) => { onChange("kecamatan_id", selected || null); onChange("kecamatan_name", item?.name || ""); onChange("desa_id", null); onChange("desa_name", ""); }} />
          <SearchableSelect label="Desa / Kelurahan" placeholder="Pilih desa/kelurahan" searchPlaceholder="Cari desa/kelurahan..." emptyMessage="Desa/kelurahan tidak ditemukan" disabled={!value.kecamatan_id} fetchUrl={value.kecamatan_id ? `${API}/wilayah/desa?kecamatan_id=${value.kecamatan_id}` : undefined} valueKey="id" labelKey="name" value={value.desa_id || ""} onChange={(selected, item) => { onChange("desa_id", selected || null); onChange("desa_name", item?.name || ""); }} />
        </div>
      </section>

      <TenantPickupLocation value={value} onChange={onChange} />

      <section className="space-y-5 rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] p-5 sm:p-7">
        <SectionTitle title="Media sosial" description="Tambahkan kanal resmi usaha jika tersedia." />
        <div className="grid gap-4 sm:grid-cols-3">
          <TextInput label="Facebook" placeholder="Tautan atau nama akun Facebook" value={value.facebook || ""} onChange={(v: string) => onChange("facebook", v)} />
          <TextInput label="Instagram" placeholder="@namaakun" value={value.instagram || ""} onChange={(v: string) => onChange("instagram", v)} />
          <TextInput label="TikTok" placeholder="@namaakun" value={value.tiktok || ""} onChange={(v: string) => onChange("tiktok", v)} />
        </div>
      </section>
    </div>
  );
}
