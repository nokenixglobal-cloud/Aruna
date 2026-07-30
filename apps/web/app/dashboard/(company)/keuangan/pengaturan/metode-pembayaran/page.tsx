//================================================================================
// apps\web\app\dashboard\(company)\keuangan\pengaturan\metode-pembayaran\page.tsx
//================================================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, CardSimIcon, Eye, Pencil, Power, Trash2 } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable, { type TableColumn, } from "@/components/ui/tables/CartTable";

import TextInput from "@/components/ui/forms/TextInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";
import BaseModal from "@/components/modals/BaseModal";

/* ===================== TYPES ===================== */

type MetodePembayaran = {
  id: string;
  name: string;
  type: string;
  description?: string | null;
  is_active?: boolean;
};

type TipeOption = {
  value: string;
  label: string;
};

type ActionTarget = {
  id: string;
  action: "toggle" | "delete";
  nextStatus?: boolean;
};

type TableRow = MetodePembayaran & {
  no: number;
};

/* ===================== PAGE ===================== */

export default function MetodePembayaranPage() {
  const router = useRouter();

  /* ===== UI STATE ===== */

  const [openForm, setOpenForm] = useState(false);

  const [openModal, setOpenModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [targetAction, setTargetAction] = useState<ActionTarget | null>(null);

  /* ===== FORM STATE ===== */

  const [nama, setNama] = useState("");
  const [tipe, setTipe] = useState("");
  const [keterangan, setKeterangan] = useState("");

  /* ===== DATA STATE ===== */

  const [listMetode, setListMetode] = useState<MetodePembayaran[]>([]);
  const [tipeOptions, setTipeOptions] = useState<TipeOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const handleDetail = (id: string) => {
    router.push(`/dashboard/keuangan/pengaturan/metode-pembayaran/${id}`);
  };  

  const handleEdit = (id: string) => {
    const data = listMetode.find((m) => m.id === id);
    if (!data) return;

    setEditId(id);
    setNama(data.name);
    setTipe(data.type);
    setKeterangan(data.description || "");

    setPasswordInput("");
    setOpenForm(true);
  };

  const handleToggle = (id: string) => {
    setTargetAction({
      id,
      action: "toggle",
      nextStatus: !listMetode.find((m) => m.id === id)?.is_active,
    });
    setOpenModal(true);
  };

  const handleDelete = (id: string) => {
    setTargetAction({
      id,
      action: "delete",
    });
    setOpenModal(true);
  };

  /* ===================== LOAD TYPES ===================== */

  const loadTypes = async () => {
    try {
      const res = await fetch("/api/system/payment-method-types", {
        cache: "no-store",
      });

      const data: TipeOption[] = await res.json();

      setTipeOptions(data);
      setTipe(data[0]?.value ?? "");
    } catch (err) {
      console.error("Gagal memuat tipe metode pembayaran", err);
    }
  };

  /* ===================== LOAD DATA ===================== */

  const loadData = async () => {
    setLoading(true);

    try {
      const res = await fetch(
        "/api/company/accounting/payment-methods",
        { cache: "no-store", credentials: "include" }
      );

      const json = await res.json();

      const data: MetodePembayaran[] = Array.isArray(json)
        ? json
        : Array.isArray(json.data)
        ? json.data
        : [];

      setListMetode(
        data.map((m: any) => ({
          ...m,
          is_active: Boolean(m.is_active),
        }))
      );
    } catch (err) {
      console.error("Gagal memuat metode pembayaran", err);
    } finally {
      setLoading(false);
    }
  };

  /* ===================== INIT ===================== */

  useEffect(() => {
    loadTypes();
    loadData();
  }, []);

  /* ===================== SAVE ===================== */
  const handleSimpan = async () => {
    if (!nama.trim() || !tipe) return;

    if (editId && !passwordInput) {
      setOpenModal(true);
      return;
    }

    try {

      if (editId) {
        if (!passwordInput.trim()) {
          alert("Password tenant wajib diisi");
          return;
        }        
        // ===== UPDATE =====
      await fetch(`/api/company/accounting/payment-methods/${editId}`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Tenant ${passwordInput.trim()}`,
        },
        body: JSON.stringify({
          name: nama,
          type: tipe,
          description: keterangan || null,
        }),
      });

      } else {
        // ===== CREATE =====
        await fetch("/api/company/accounting/payment-methods", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: nama,
            type: tipe,
            description: keterangan || null,
          }),
        });
      }

      await loadData();

      // reset form
      setEditId(null);
      setNama("");
      setKeterangan("");
      setOpenForm(false);

    } catch (err) {
      console.error("Gagal menyimpan metode pembayaran", err);
    }
  };

  /* ===================== CONFIRM ACTION ===================== */

  const handleConfirmAction = async () => {
    if (!targetAction) return;

    const { id, action, nextStatus } = targetAction;

    const baseUrl = `/api/company/accounting/payment-methods/${id}`;

    const headers = {
      "Content-Type": "application/json",
      Authorization: `Tenant ${passwordInput.trim()}`,
    };

    try {
      if (action === "delete") {
        await fetch(baseUrl, {
          method: "DELETE",
          credentials: "include",
          headers,
        });
      } else {
        await fetch(baseUrl, {
          method: "PATCH",
          credentials: "include",
          headers,
          body: JSON.stringify({
            is_active: nextStatus,
          }),
        });
      }

      setPasswordInput("");
      setTargetAction(null);
      setOpenModal(false);

      loadData();

    } catch (err) {
      console.error("ACTION FAILED", err);
      alert("Aksi gagal diproses");
    }
  };

  /* ===================== TABLE ===================== */

/* ===================== TABLE ===================== */

const columns: TableColumn<TableRow>[] = [
  {
    key: "no",
    label: "No",
    width: "60",
    className: "text-center w-[60px]",
    render: (_row: any, index: number) => (
      <span className="text-sm text-gray-500">{index + 1}</span>
    ),
  },

  {
    key: "action",
    label: "",
    width: "60",
    className: "text-center w-[60px]",
    render: (row: MetodePembayaran) => (
      <RowActionMenu
        actions={[
          {
            label: "Detail",
            icon: <Eye size={16} />,
            onClick: () => handleDetail(row.id),
          },
          {
            label: "Edit",
            icon: <Pencil size={16} />,
            onClick: () => handleEdit(row.id),
          },
          {
            label: row.is_active ? "Nonaktifkan" : "Aktifkan",
            icon: <Power size={16} />,
            onClick: () => handleToggle(row.id),
          },
          {
            label: "Hapus",
            icon: <Trash2 size={16} />,
            danger: true,
            onClick: () => handleDelete(row.id),
          },
        ]}
      />
    ),
  },

  {
    key: "name",
    label: "Nama Metode",
    render: (row: MetodePembayaran) => (
      <div className="flex items-center gap-2">
        <span
          className={`font-semibold ${
            row.is_active
              ? "text-purple-600"
              : "text-gray-400 line-through"
          }`}
        >
          {row.name}
        </span>

        <StatusPill active={row.is_active} />
      </div>
    ),
  },

  { key: "type", label: "Type" },

  { key: "description", label: "Keterangan" },
];

  const tableData: TableRow[] = listMetode.map((m, i) => ({
    ...m,
    no: i + 1,
  }));

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Metode Pembayaran"
        subtitle="Atur daftar metode pembayaran yang dapat digunakan pada transaksi"
        icon={<CardSimIcon size={24} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {!openForm && (
        <ActionButton
          variant="primary"
          className="min-w-[200px]"
          onClick={() => setOpenForm(true)}
        >
          + Metode Pembayaran
        </ActionButton>
      )}

      {openForm && (
        <div className="rounded-xl border p-6 space-y-6 bg-white dark:bg-black/20">

          <div className="grid md:grid-cols-2 gap-4">
            <TextInput
              label="Nama Metode"
              value={nama}
              onChange={(v) => setNama(String(v))}
            />

            <SelectDropdown
              label="Tipe Metode"
              value={tipe}
              onChange={(v) => setTipe(String(v))}
              options={tipeOptions}
            />
          </div>

          <TextAreaInput
            label="Keterangan"
            value={keterangan}
            onChange={(v: string) => setKeterangan(v)}
          />

          <div className="flex gap-2 pt-4">
            <ActionButton
              variant="outline"
              onClick={() => setOpenForm(false)}
            >
              Tutup
            </ActionButton>

            <ActionButton
              variant="primary"
              onClick={handleSimpan}
            >
              Simpan Metode
            </ActionButton>
          </div>
        </div>
      )}

      <CartTable<TableRow>
        columns={columns}
        data={tableData}
        striped
        hoverable
        loading={loading}
      />

      {/* ===== MODAL KONFIRMASI ===== */}

      <BaseModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Konfirmasi Aksi"
      >
        <div className="space-y-4">

          <p className="text-sm">
            Masukkan password <strong>owner</strong> untuk melanjutkan aksi ini.
          </p>

          <TextInput
            type="password"
            label="Password Owner"
            value={passwordInput}
            onChange={(v) => setPasswordInput(String(v))}
          />

          <div className="flex justify-end gap-2 pt-2">

            <ActionButton
              variant="outline"
              onClick={() => setOpenModal(false)}
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="destructive"
              onClick={handleConfirmAction}
            >
              Konfirmasi
            </ActionButton>

          </div>
        </div>
      </BaseModal>

    </div>
  );
}