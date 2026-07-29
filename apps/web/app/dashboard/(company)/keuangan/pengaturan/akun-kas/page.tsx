//===============================================================================
// D:\aruna\apps\web\app\dashboard\keuangan\pengaturan-keuangan\akun-kas\page.tsx
//===============================================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, CreditCard, Trash2 } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable from "@/components/ui/tables/CartTable";

import TextInput from "@/components/ui/forms/TextInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import BaseModal from "@/components/modals/BaseModal";

// ==== JENIS AKUN ==== //
const JENIS_KAS = ["KAS", "BANK", "E-WALLET"];

// ==== TYPE ==== //
type AkunKas = {
  id: string;
  companyId: string;
  tenantId: string;
  accountName: string;
  accountCode: string;
  accountType: string;
  isActive: boolean;
  accountHolderName: string;
  description?: string;
  bankLogo?: string | null;
};

export default function AkunKasPage() {
  const router = useRouter();

  // ==== COMPANY & TENANT dari login ==== //
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [tenantId, setTenantId] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
      const res = await fetch(`${API}/auth/user/me`, { cache: "no-store", credentials: "include" });

      if (!res.ok) {
        console.error("endpoint profile belum cocok");
        return;
      }

      const profile = await res.json();
      const user = profile?.user;

    setCompanyId(profile?.company?.id ?? profile?.activeCompany?.id ?? null);
    setTenantId(profile?.tenant?.id ?? profile?.user?.tenant_id ?? null);
    };

    loadProfile();
  }, []);

  // ==== UI state ==== //
  const [openForm, setOpenForm] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // ==== form input ==== //
  const [accountName, setAccountName] = useState("");
  const [jenis, setJenis] = useState(JENIS_KAS[0]);
  const [accountCode, setAccountCode] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [description, setDescription] = useState("");

  // >>> TAMBAHAN UNTUK LOGO BANK <<<
  const [bankLogo, setBankLogo] = useState<string | null>(null);
  const [bankLogoPreview, setBankLogoPreview] = useState<string | null>(null); 

  // ==== data state ==== //
  const [data, setData] = useState<AkunKas[]>([]);
  const safeData = Array.isArray(data) ? data : [];

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [actionType, setActionType] = useState<"delete" | "toggle" | null>(null);
  const [toggleTarget, setToggleTarget] = useState<{ id: string; status: boolean } | null>(null);


  // ==== fetch list ==== //
  const loadData = async () => {

    const url = `/api/company/accounting/accounts`;
    const res = await fetch(url, {
      cache: "no-store",
      credentials: "include",
    });
    const result = await res.json();

    // === FIX: ubah snake_case → camelCase ===
    const list = Array.isArray(result) ? result : result?.data || [];

    const mapped = list.map((item: any) => ({
      ...item,
      isActive: item.is_active ?? item.isActive ?? true,
    }));


    setData(mapped);
  };

  useEffect(() => {
    loadData();
  }, []);

  // ==== SAVE ==== //
  const handleSimpan = async () => {
    if (!accountName.trim() || !tenantId) {
      console.error("GAGAL SIMPAN — nilai kosong (nama akun / tenantId):", {
        accountName, tenantId
      });
      return;
    }

    const res = await fetch(`/api/company/accounting/accounts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        accountType: jenis,
        accountName,
        accountCode,
        accountHolderName,
        description,
        bankLogo,
      }),
    });

    if (!res.ok) {
      console.error("GAGAL SIMPAN — response error:", await res.text());
      return;
    }

    await loadData();
    setAccountName("");
    setAccountCode("");
    setDescription("");
    setJenis(JENIS_KAS[0]);
    setAccountHolderName("");
    setBankLogo(null); // reset logo
    setOpenForm(false);
  };

  // ==== DELETE ==== //
const handleDelete = async () => {
  if (!deleteId || !passwordInput.trim()) return;

  const res = await fetch(
    `/api/company/accounting/accounts/${deleteId}/delete`,
    {
      method: "POST", // ⬅️ BUKAN DELETE
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        password: passwordInput,
      }),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    console.error("GAGAL HAPUS AKUN KAS:", err);
    return;
  }

  await loadData();
  setPasswordInput("");
  setDeleteId(null);
  setOpenModal(false);
};


  // ==== TABEL ==== //
  const columns = [
    { key: "no", label: "No" },
    { key: "bankLogo", label: "Logo" },
    { key: "accountName", label: "Nama Akun Kas" },
    { key: "accountCode", label: "Kode" },
    { key: "accountHolderName", label: "Nama Rekening" },
    { key: "description", label: "Keterangan" },
    { key: "aksi", label: "Aksi" },
  ];

  const dataWithActions = safeData.map((item, index) => ({
    no: index + 1,
    ...item,

    accountHolderName: item.accountHolderName,

    // >>> TAMPILKAN LOGO DI TABEL <<<
    bankLogo: item.bankLogo ? (
      <img
        src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api','')}${item.bankLogo}`}
        className="max-h-8 max-w-[120px] object-contain bg-white dark:bg-gray-800 rounded-md p-1"
      />
    ) : null,

    aksi: (
      <div className="flex items-center gap-2">
        {/* === TOGGLE STATUS BUTTON PREMIUM === */}
        <button
          onClick={() => {
            setActionType("toggle");
            setToggleTarget({ id: item.id, status: !item.isActive });
            setOpenModal(true); // ⬅️ WAJIB
          }}
          className={`
            px-3 py-[3px] text-xs font-medium rounded-full
            border transition-all
            ${item.isActive
              ? "bg-green-600 border-green-700 text-white hover:bg-green-700"
              : "bg-gray-200 border-gray-400 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:border-gray-500 dark:text-white"}
          `}
        >
          {item.isActive ? "Nonaktifkan" : "Aktifkan"}
        </button>

        <ActionButton
          variant="destructive"
          icon={Trash2}
          className="!px-2"
          onClick={() => {
            setActionType("delete");
            setDeleteId(item.id);
            setOpenModal(true);
          }}
        />
      </div>
    ),

  }));

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Akun Kas / Rekening"
        subtitle="Atur daftar akun kas & rekening yang digunakan pada transaksi"
        icon={<CreditCard size={24} />}
        className="mt-8"          
        actions={
          <ActionButton 
            variant="secondary" 
            icon={ArrowLeft} 
            onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      {!openForm && (
        <ActionButton
          variant="secondary"
          className="min-w-[160px] justify-center"
          onClick={() => setOpenForm(true)}
        >
          + Akun Kas
        </ActionButton>
      )}
      
      {openForm && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-6 space-y-6">
          <div className="grid md:grid-cols-3 gap-4">
            <TextInput
              label="Nama Akun Kas"
              value={accountName}
              onChange={(value) => setAccountName(value as string)}
            />

            <SelectDropdown
              label="Jenis"
              value={jenis}
              onChange={(val) => setJenis(String(val))}
              options={JENIS_KAS.map((v) => ({ label: v, value: v }))}
            />

            <TextInput
              label="Kode Akun"
              value={accountCode}
              onChange={(value) => setAccountCode(value as string)}
            />
          </div>

          {/* === NAMA REKENING + UPLOAD LOGO === */}
          <div className="grid md:grid-cols-3 gap-4">
            {/* <<< KOLOM BARU DI SEBELAH KIRI LOGO >>> */}
            <TextInput
              label="Nama Rekening"
              placeholder="contoh: PT. Nokenix Global"
              value={accountHolderName}
              onChange={(value) => setAccountHolderName(value as string)}
            />

            {/* === UPLOAD LOGO + PREVIEW === */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Logo Akun / Logo Bank</label>
              <input
                type="file"
                accept="image/*"
                className="block w-full text-sm"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  setUploadingLogo(true); // <<< MULAI

                  const localUrl = URL.createObjectURL(file);
                  setBankLogoPreview(localUrl);

                  const formData = new FormData();
                  formData.append("file", file);

                  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

                  const res = await fetch(`${API}/upload/cash`, {
                    method: "POST",
                    body: formData,
                    credentials: "include",
                  });

                  const uploaded = await res.json();
                  const baseUrl = API.replace("/api", "");

                  const serverUrl =
                    uploaded?.url ??
                    (uploaded?.path ? `${baseUrl}${uploaded.path}` : null) ??
                    (uploaded?.filePath ? `${baseUrl}${uploaded.filePath}` : null) ??
                    (uploaded?.filename ? `${baseUrl}/uploads/logo-banks/${uploaded.filename}` : null);
                  setBankLogo(serverUrl);
                  setUploadingLogo(false); 
                }}
              />

              {bankLogoPreview && (
                <div className="h-20 w-20 relative rounded-md border bg-white dark:bg-gray-800 flex items-center justify-center overflow-hidden">
                  <img src={bankLogoPreview} alt="preview logo" className="max-h-full max-w-full object-contain" />
                  <button
                    type="button"
                    onClick={() => {
                      setBankLogo(null);
                      setBankLogoPreview(null);
                    }}
                    className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          </div>

          <TextInput
            label="Keterangan"
            value={description}
            onChange={(value) => setDescription(value as string)}
          />

          <div className="flex gap-2 pt-4">
            <ActionButton 
              variant="secondary" 
              className="w-40 justify-center"
              onClick={() => setOpenForm(false)}>
              Tutup
            </ActionButton>
            <ActionButton
              variant="secondary"
              className="w-48 justify-center"
              onClick={handleSimpan}
              disabled={uploadingLogo} 
            >
              Simpan Akun Kas
            </ActionButton>
          </div>
        </div>
      )}

      <CartTable columns={columns} data={dataWithActions} striped hoverable />

      <BaseModal
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setActionType(null);
          setDeleteId(null);
          setToggleTarget(null);
          setPasswordInput("");
          setShowPassword(false);
        }}
        title={
          actionType === "delete"
            ? "Konfirmasi Hapus Akun Kas"
            : "Konfirmasi Ubah Status Akun"
        }
      >
        <div className="space-y-4">
          <p className="text-sm">
            Masukkan password <strong>owner</strong>{" "}
            {actionType === "delete"
              ? "untuk menghapus akun kas ini."
              : "untuk mengubah status akun kas ini."}
          </p>

          {/* PASSWORD INPUT + EYE */}
          <div className="relative">
            <TextInput
              type={showPassword ? "text" : "password"}
              label="Password Owner"
              placeholder="********"
              value={passwordInput}
              onChange={(value) => setPasswordInput(value as string)}
            />
          </div>

          {/* ACTION BUTTON */}
          <div className="flex justify-end gap-2 pt-2">
            <ActionButton
              variant="outline"
              onClick={() => {
                setOpenModal(false);
                setActionType(null);
                setDeleteId(null);
                setToggleTarget(null);
                setPasswordInput("");
                setShowPassword(false);
              }}
            >
              Batal
            </ActionButton>

            <ActionButton
              variant={actionType === "delete" ? "destructive" : "primary"}
              disabled={!passwordInput.trim()}
              onClick={async () => {
                // ===== DELETE =====
                if (actionType === "delete" && deleteId) {
                  await handleDelete();
                  return;
                }

                // ===== TOGGLE AKTIF / NONAKTIF =====
                if (actionType === "toggle" && toggleTarget) {
                  const res = await fetch(
                    `/api/company/accounting/accounts/${toggleTarget.id}/toggle`,
                    {
                      method: "POST", // ✅ BUKAN PATCH
                      credentials: "include",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        isActive: toggleTarget.status,
                        password: passwordInput,
                      }),
                    }
                  );

                  if (!res.ok) {
                    console.error(await res.text());
                    return;
                  }

                  await loadData();
                }

                // reset
                setPasswordInput("");
                setDeleteId(null);
                setToggleTarget(null);
                setActionType(null);
                setShowPassword(false);
                setOpenModal(false);
              }}
            >
              {actionType === "delete" ? "Hapus Sekarang" : "Konfirmasi"}
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}
