//==============================================================================
// apps\web\app\dashboard\(company)\keuangan\pengaturan\components\AkunKasTable.tsx
//==============================================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import CartTable from "@/components/ui/tables/CartTable";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";
import TextInput from "@/components/ui/forms/TextInput";

type AkunKas = {
  id: string;
  accountName: string;
  accountCode: string;
  accountHolderName: string;
  description?: string;
  bankLogo?: string | null;
  isActive: boolean;
};

export default function AkunKasTable() {
  const router = useRouter();
  const [data, setData] = useState<AkunKas[]>([]);
  const [openModal, setOpenModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState("");

  const loadData = async () => {
    const res = await fetch(`/api/company/accounting/accounts`, {
      cache: "no-store",
      credentials: "include",
    });
    const result = await res.json();
    const list = Array.isArray(result) ? result : result?.data || [];

    setData(list.map((i: any) => ({
      ...i,
      isActive: i.is_active ?? i.isActive ?? true,
    })));
  };

  useEffect(() => { loadData(); }, []);

  const columns = [
    { key: "no", label: "No" },
    { key: "bankLogo", label: "Logo" },
    { key: "accountName", label: "Nama Akun Kas" },
    { key: "accountCode", label: "Kode" },
    { key: "accountHolderName", label: "Nama Rekening" },
    { key: "description", label: "Keterangan" },
    { key: "aksi", label: "Aksi" },
  ];

  const rows = data.map((item, index) => ({
    no: index + 1,
    ...item,
    bankLogo: item.bankLogo ? (
      <img
        src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api','')}${item.bankLogo}`}
        className="max-h-8 max-w-[120px] object-contain bg-white dark:bg-gray-800 rounded-md p-1"
      />
    ) : null,
    aksi: (
      <ActionButton
        variant="destructive"
        icon={Trash2}
        className="!px-2"
        onClick={() => {
          setDeleteId(item.id);
          setOpenModal(true);
        }}
      />
    ),
  }));

  return (
    <>
      <CartTable columns={columns} data={rows} striped hoverable />

        {/* === BUTTON TAMBAH AKUN KAS === */}
        <div className="flex justify-center pt-6">
          <ActionButton
            variant="secondary"
            className="min-w-[220px] justify-center"
            onClick={() => router.push("/dashboard/keuangan/pengaturan/akun-kas")}
          >
            + Tambah Akun Kas
          </ActionButton>
        </div>

      <BaseModal open={openModal} onClose={() => setOpenModal(false)} title="Konfirmasi Hapus">
        <TextInput
          label="Password Owner"
          type="password"
          value={passwordInput}
          onChange={(v) => setPasswordInput(v as string)}
        />
        <ActionButton variant="destructive" className="mt-4 w-full">
          Hapus
        </ActionButton>
      </BaseModal>
      
    </>
  );
}
