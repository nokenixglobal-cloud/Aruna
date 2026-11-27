// ======================================
// apps\web\app\admin\admins\add\page.tsx
// ======================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ShieldPlus,
  MapPinned,
  MailCheck,
} from "lucide-react";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import BaseModal from "@/components/modals/BaseModal";

export default function AddAdminPage() {
  const router = useRouter();

  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [provinceId, setProvinceId] = useState("");
  const [scopeLevel, setScopeLevel] = useState<"GLOBAL" | "PROVINCE" | "KABUPATEN">("PROVINCE");
  const [kabupatenId, setKabupatenId] = useState("");
  const [roleId, setRoleId] = useState("");

  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [actionError, setActionError] = useState("");
  const [inviteResult, setInviteResult] = useState<{
    email: string;
    sent: boolean;
    developmentLink?: string;
    error?: string;
  } | null>(null);

  const closeDrawer = () => {
    if (saving) return;

    router.push("/admin/admins");
  };

  const submit = () => {
    setErrorMsg("");

    const cleanNama = nama.trim();
    const cleanEmail = email.trim();

    if (!cleanNama) {
      setErrorMsg("Nama admin wajib diisi.");
      return;
    }

    if (!cleanEmail) {
      setErrorMsg("Email wajib diisi.");
      return;
    }

    if (scopeLevel !== "GLOBAL" && !provinceId) {
      setErrorMsg("Provinsi penugasan wajib dipilih.");
      return;
    }

    if (scopeLevel === "KABUPATEN" && !kabupatenId) {
      setErrorMsg("Kabupaten/Kota penugasan wajib dipilih.");
      return;
    }

    if (!roleId) {
      setErrorMsg("Role admin sistem wajib dipilih.");
      return;
    }

    setConfirmSaveOpen(true);
  };

  const saveAdmin = async () => {
    setConfirmSaveOpen(false);
    const cleanNama = nama.trim();
    const cleanEmail = email.trim();
    setSaving(true);

    try {
      const API =
        process.env.NEXT_PUBLIC_API_URL ||
        "http://localhost:4000/api";

      const res = await fetch(
        `${API}/admin/admins/add`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nama: cleanNama,
            email: cleanEmail,
            role_id: roleId,
            scope_level: scopeLevel,
            province_id: scopeLevel === "GLOBAL" ? null : provinceId,
            kabupaten_id: scopeLevel === "KABUPATEN" ? kabupatenId : null,
            status: "active",
          }),
        },
      );

      const data = await res.json().catch(() => null);

      if (res.status === 401) {
        setActionError("Sesi admin telah berakhir. Silakan login ulang.");
        return;
      }

      if (!res.ok) {
        throw new Error(
          data?.message ||
            "Gagal menambahkan administrator.",
        );
      }

      const notification = data?.password_setup_notification;
      setInviteResult({
        email: cleanEmail,
        sent: notification?.sent === true,
        ...(typeof notification?.developmentLink === "string"
          ? { developmentLink: notification.developmentLink }
          : {}),
        ...(typeof notification?.error === "string"
          ? { error: notification.error }
          : {}),
      });
    } catch (error) {
      console.error("Add admin error:", error);
      setErrorMsg("");
      setActionError(error instanceof Error ? error.message : "Terjadi kesalahan pada server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
    <Drawer
      open
      onClose={closeDrawer}
      title="Tambah Admin Baru"
      description="Buat akun administrator baru untuk sistem."
      size="lg"
      closeOnOverlayClick={!saving}
      closeOnEscape={!saving}
      contentClassName="px-5 pb-8 pt-5 sm:px-6"
      footer={
        <div className="grid grid-cols-2 gap-3">
          <ActionButton
            variant="ghost"
            size="md"
            fullWidth
            disabled={saving}
            onClick={closeDrawer}
          >
            Batal
          </ActionButton>
          <ActionButton
            variant="primary"
            size="md"
            icon={ShieldPlus}
            fullWidth
            loading={saving}
            disabled={saving}
            onClick={submit}
          >
            {saving ? "Menyimpan..." : "Simpan Admin"}
          </ActionButton>
        </div>
      }
    >
      <div className="space-y-6">
        {/* ==================================================
            HEADER
        ================================================== */}

        <div
          className="
            relative
            overflow-hidden
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--brand-primary-soft)]
            p-5
          "
        >
          <div
            className="
              pointer-events-none
              absolute
              -right-12
              -top-12
              h-32
              w-32
              rounded-full
              bg-[var(--brand-primary)]
              opacity-10
              blur-3xl
            "
          />

          <div className="relative flex items-center gap-4">
            <div
              className="
                flex
                h-12
                w-12
                shrink-0
                items-center
                justify-center
                rounded-2xl
                bg-[var(--brand-primary)]
                text-[var(--primary-foreground)]
                shadow-lg
              "
            >
              <ShieldPlus size={22} />
            </div>

            <div className="min-w-0">
              <p
                className="
                  text-[10px]
                  font-black
                  uppercase
                  tracking-[0.18em]
                  text-[var(--brand-primary)]
                "
              >
                Administrasi
              </p>

              <h3
                className="
                  mt-1
                  text-lg
                  font-bold
                  tracking-tight
                  text-[var(--fg)]
                "
              >
                Administrator Baru
              </h3>

              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                Isi informasi akun administrator
                dengan lengkap.
              </p>
            </div>
          </div>
        </div>

        {/* ==================================================
            ERROR
        ================================================== */}

        {errorMsg && (
          <div
            className="
              flex
              items-start
              gap-3
              rounded-2xl
              border
              border-[var(--danger)]/25
              bg-[var(--danger)]/10
              px-4
              py-3.5
              text-sm
              text-[var(--danger)]
            "
            role="alert"
          >
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />

            <span className="leading-5">
              {errorMsg}
            </span>
          </div>
        )}

        {/* ==================================================
            FORM
        ================================================== */}

        <div className="space-y-5">
          {/* NAMA */}

          <TextInput
            label="Nama Admin"
            value={nama}
            onChange={(value) => setNama(value)}
            placeholder="Nama lengkap"
            autoComplete="name"
          />

          {/* EMAIL */}

          <TextInput
            label="Email"
            type="email"
            value={email}
            onChange={(value) => setEmail(value)}
            placeholder="email@example.com"
            autoComplete="email"
          />

          <SearchableSelect
            label="Cakupan Administrator"
            placeholder="Pilih cakupan administrator"
            icon={<MapPinned size={18} />}
            options={[
              { value: "GLOBAL", label: "Pusat (Lintas Wilayah)" },
              { value: "PROVINCE", label: "Admin Provinsi" },
              { value: "KABUPATEN", label: "Admin Kabupaten/Kota" },
            ]}
            value={scopeLevel}
            searchKeys={["label"]}
            searchPlaceholder="Cari cakupan..."
            emptyMessage="Cakupan administrator tidak ditemukan"
            required
            disabled={saving}
            onChange={(value) => {
              const nextScope = value as "GLOBAL" | "PROVINCE" | "KABUPATEN";
              setScopeLevel(nextScope);
              setKabupatenId("");
              if (nextScope === "GLOBAL") setProvinceId("");
            }}
            helperText="Pusat mencakup seluruh wilayah. Provinsi atau Kabupaten/Kota dibatasi pada wilayah penugasan; hak tindakan mengikuti role yang dipilih."
          />

          {/* PROVINSI */}

          {scopeLevel !== "GLOBAL" && <SearchableSelect
            label="Wilayah Provinsi"
            placeholder="Pilih provinsi"
            icon={<MapPinned size={18} />}
            fetchUrl={
              `${
                process.env.NEXT_PUBLIC_API_URL ||
                "http://localhost:4000/api"
              }/wilayah/provinsi`
            }
            value={provinceId}
            valueKey="id"
            labelKey="name"
            searchKeys={["id", "name"]}
            searchPlaceholder="Cari provinsi..."
            emptyMessage="Provinsi tidak ditemukan"
            required
            disabled={saving}
            onChange={(value) => { setProvinceId(value); setKabupatenId(""); }}
            helperText="Pilih provinsi penugasan administrator."
          />}

          {scopeLevel === "KABUPATEN" && <SearchableSelect
            label="Wilayah Kabupaten/Kota"
            placeholder={provinceId ? "Pilih kabupaten/kota" : "Pilih provinsi terlebih dahulu"}
            icon={<MapPinned size={18} />}
            fetchUrl={provinceId ? `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"}/wilayah/kabupaten?provinsi_id=${encodeURIComponent(provinceId)}` : undefined}
            value={kabupatenId}
            valueKey="id"
            labelKey="name"
            searchKeys={["id", "name"]}
            searchPlaceholder="Cari kabupaten/kota..."
            emptyMessage="Kabupaten/kota tidak ditemukan"
            required
            disabled={saving || !provinceId}
            onChange={(value) => setKabupatenId(value)}
            helperText="Admin ini hanya dapat mengelola pengajuan dari kabupaten/kota yang dipilih."
          />}

          {/* ROLE ADMIN SISTEM */}

          <SearchableSelect
            label="Role Admin Sistem"
            placeholder="Pilih role sistem"
            fetchUrl={`${
              process.env.NEXT_PUBLIC_API_URL ||
              "http://localhost:4000/api"
            }/core/roles/system-options`}
            value={roleId}
            valueKey="id"
            labelKey="name"
            searchKeys={["name", "description"]}
            searchPlaceholder="Cari role sistem..."
            emptyMessage="Role sistem tidak ditemukan"
            required
            disabled={saving}
            onChange={(value) => setRoleId(value)}
            helperText={scopeLevel === "GLOBAL"
              ? "Untuk admin pusat gunakan role ADMIN_HO. Hak tindakan tetap mengikuti Hak Akses Role."
              : "Untuk admin regional gunakan role ADMIN_RO. Hak tindakan tetap mengikuti Hak Akses Role."}
          />

          <div className="flex items-start gap-3 rounded-xl border border-[var(--primary)]/15 bg-[var(--brand-primary-soft)]/40 px-4 py-3">
            <MailCheck size={18} className="mt-0.5 shrink-0 text-[var(--brand-primary)]" />
            <p className="text-xs leading-5 text-[var(--text-soft)]">
              Admin akan menerima tautan sekali pakai melalui email untuk membuat password sendiri. Tautan berlaku selama 24 jam.
            </p>
          </div>
        </div>
      </div>
    </Drawer>
    <BaseModal
      open={confirmSaveOpen}
      onClose={() => !saving && setConfirmSaveOpen(false)}
      title="Simpan administrator baru?"
      subtitle={nama.trim() || "Administrator"}
      icon={<ShieldPlus size={18} />}
      closeOnOverlay={!saving}
      closeOnEsc={!saving}
      footer={<div className="grid grid-cols-2 gap-3">
        <ActionButton variant="ghost" size="md" fullWidth disabled={saving} onClick={() => setConfirmSaveOpen(false)}>Batal</ActionButton>
        <ActionButton variant="primary" size="md" fullWidth loading={saving} disabled={saving} onClick={() => void saveAdmin()}>
          {saving ? "Menyimpan..." : "Ya, Simpan"}
        </ActionButton>
      </div>}
    >
      <p className="text-sm leading-6 text-[var(--text-soft)]">
        Admin akan dibuat dengan cakupan {scopeLevel === "GLOBAL" ? "Pusat (lintas wilayah)" : scopeLevel === "PROVINCE" ? "provinsi" : "kabupaten/kota"}. Hak tindakan ditentukan oleh role yang dipilih. Tautan untuk membuat password akan dikirim ke {email.trim() || "email admin"}.
      </p>
    </BaseModal>
    <BaseModal
      open={Boolean(inviteResult)}
      onClose={closeDrawer}
      title={inviteResult?.sent ? "Admin berhasil dibuat" : "Admin dibuat"}
      subtitle={inviteResult?.email}
      icon={inviteResult?.sent ? <CheckCircle2 size={18} /> : <MailCheck size={18} />}
      closeOnOverlay={false}
      footer={<ActionButton variant="primary" size="md" fullWidth onClick={closeDrawer}>Kembali ke daftar administrator</ActionButton>}
    >
      <div className="space-y-3 text-sm leading-6 text-[var(--text-soft)]">
        <p>
          {inviteResult?.sent
            ? `Tautan untuk membuat password sudah dikirim ke ${inviteResult.email}. Tautan berlaku 24 jam dan hanya dapat digunakan sekali.`
            : inviteResult?.developmentLink
              ? "Admin berhasil dibuat. Email belum dikonfigurasi; gunakan tautan aktivasi untuk pengembangan lokal."
              : inviteResult?.error || "Admin berhasil dibuat. Gunakan aksi kirim ulang tautan password jika diperlukan."}
        </p>
        {inviteResult?.developmentLink && (
          <a href={inviteResult.developmentLink} target="_blank" rel="noreferrer" className="inline-flex break-all font-semibold text-[var(--brand-primary)] underline underline-offset-4">
            Buka tautan pengaturan password
          </a>
        )}
      </div>
    </BaseModal>
    <BaseModal
      open={Boolean(actionError)}
      onClose={() => setActionError("")}
      title="Admin belum berhasil dibuat"
      subtitle="Periksa informasi berikut, lalu coba lagi."
      icon={<AlertCircle size={18} />}
      footer={<ActionButton variant="primary" size="md" fullWidth onClick={() => setActionError("")}>Tutup</ActionButton>}
    >
      <p className="text-sm leading-6 text-[var(--text-soft)]">{actionError}</p>
    </BaseModal>
    </>
  );
}
