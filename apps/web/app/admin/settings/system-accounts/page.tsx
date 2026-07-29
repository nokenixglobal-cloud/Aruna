//===============================================================================
// D:\aruna\apps\web\app\dashboard\keuangan\pengaturan-keuangan\akun-kas\page.tsx
//===============================================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Trash2 } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable from "@/components/ui/tables/CartTable";

import TextInput from "@/components/ui/forms/TextInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import BaseModal from "@/components/modals/BaseModal";

const JENIS_KAS = ["KAS", "BANK", "E-WALLET"];

type AkunKas = {
  id: string;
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

  const [openForm, setOpenForm] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const [accountName, setAccountName] = useState("");
  const [jenis, setJenis] = useState(JENIS_KAS[0]);
  const [accountCode, setAccountCode] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [description, setDescription] = useState("");

  const [bankLogo, setBankLogo] = useState<string | null>(null);
  const [bankLogoPreview, setBankLogoPreview] = useState<string | null>(null);

  const [data, setData] = useState<AkunKas[]>([]);
  const safeData = Array.isArray(data) ? data : [];

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [actionType, setActionType] = useState<"delete" | "toggle" | null>(null);
  const [toggleTarget, setToggleTarget] = useState<{ id: string } | null>(null);

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  // ===== LOAD DATA =====
  const loadData = async () => {
    const res = await fetch(`${API}/system/settings/system-accounts`, {
      cache: "no-store",
      credentials: "include",
    });

    const result = await res.json();
    setData(Array.isArray(result) ? result : []);
  };

  useEffect(() => {
    loadData();
  }, []);

  // ===== SIMPAN =====
  const handleSimpan = async () => {
    const res = await fetch(`${API}/system/settings/system-accounts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        accountType: jenis,
        accountName,
        accountCode,
        accountHolderName,
        description,
        bankLogo,
      }),
    });

    if (!res.ok) return;

    await loadData();
    setOpenForm(false);
    setAccountName("");
    setAccountCode("");
    setAccountHolderName("");
    setDescription("");
    setBankLogo(null);
    setBankLogoPreview(null);
  };

  // ===== DELETE =====
  const handleDelete = async () => {
    if (!deleteId) return;

    const res = await fetch(
      `${API}/system/settings/system-accounts/${deleteId}`,
      {
        method: "DELETE",
        credentials: "include",
      }
    );

    if (!res.ok) return;

    await loadData();
    setOpenModal(false);
    setDeleteId(null);
    setPasswordInput("");
  };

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
    bankLogo: item.bankLogo ? (
      <img
        src={
          item.bankLogo?.startsWith("http")
            ? item.bankLogo
            : `${process.env.NEXT_PUBLIC_API_URL?.replace("/api", "")}${item.bankLogo}`
        }
        className="max-h-8 max-w-[120px] object-contain bg-white dark:bg-gray-800 rounded-md p-1"
      />
    ) : null,
    aksi: (
      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            setActionType("toggle");
            setToggleTarget({ id: item.id });
            setOpenModal(true);
          }}
          className={`px-3 py-[3px] text-xs rounded-full ${
            item.isActive
              ? "bg-green-600 text-white"
              : "bg-gray-300 text-gray-700"
          }`}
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
    <div className="w-full px-4 pb-20 space-y-8">
      <PageHeader
        title="Akun Kas / Rekening"
        subtitle="Atur daftar akun kas & rekening"
        actions={
          <ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />
  
      {!openForm && (
        <ActionButton
          variant="primary"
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
              onChange={(v) => setAccountName(v as string)}
            />

            <SelectDropdown
              label="Jenis"
              value={jenis}
              onChange={(value) => setJenis(value as string)}
              options={JENIS_KAS.map((v) => ({
                label: v,
                value: v,
              }))}
            />

            <TextInput
              label="Kode Akun"
              value={accountCode}
              onChange={(v) => setAccountCode(v as string)}
            />
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <TextInput
              label="Nama Rekening"
              value={accountHolderName}
              onChange={(v) => setAccountHolderName(v as string)}
            />

            <div className="space-y-2">
              <label className="text-sm font-medium">Logo Akun / Bank</label>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  setUploadingLogo(true);
                  const preview = URL.createObjectURL(file);
                  setBankLogoPreview(preview);

                  const fd = new FormData();
                  fd.append("file", file);

                  const res = await fetch(
                    `${API}/upload/cash`,
                    { method: "POST", body: fd, credentials: "include" }
                  );

                  const uploaded = await res.json();
                  setBankLogo(uploaded?.url ?? null);
                  setUploadingLogo(false);
                }}
              />

              {bankLogoPreview && (
                <img
                  src={bankLogoPreview}
                  className="h-20 w-20 object-contain border rounded"
                />
              )}
            </div>
          </div>

          <TextInput
            label="Keterangan"
            value={description}
            onChange={(v) => setDescription(v as string)}
          />

          <div className="flex gap-2 pt-4">
            <ActionButton variant="outline" onClick={() => setOpenForm(false)}>
              Tutup
            </ActionButton>

            <ActionButton
              variant="primary"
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
            ? "Konfirmasi Hapus Akun"
            : "Konfirmasi Ubah Status"
        }
      >
        <div className="space-y-4">
          <TextInput
            type={showPassword ? "text" : "password"}
            label="Password"
            value={passwordInput}
            onChange={(v) => setPasswordInput(v as string)}
          />

          <div className="flex justify-end gap-2">
            <ActionButton variant="outline" onClick={() => setOpenModal(false)}>
              Batal
            </ActionButton>

            <ActionButton
              variant={actionType === "delete" ? "destructive" : "primary"}
              onClick={async () => {
                if (actionType === "delete") {
                  await handleDelete();
                }

                if (actionType === "toggle" && toggleTarget) {
                  await fetch(
                    `${API}/system/settings/system-accounts/${toggleTarget.id}/toggle`,
                    {
                      method: "PATCH",
                      credentials: "include",
                    }
                  );
                  await loadData();
                  setOpenModal(false);
                }
              }}
            >
              Konfirmasi
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}
