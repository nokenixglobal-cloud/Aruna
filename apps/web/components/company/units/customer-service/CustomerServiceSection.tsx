//=======================================================================================
// D:\aruna\apps\web\components\company\units\customer-service\CustomerServiceSection.tsx
//=======================================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Plus,
  Search,
  Trash2,
  Power,
  Crown,
  BadgeDollarSign,
  Star,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import BaseModal from "@/components/modals/BaseModal";
import { useDashboardData } from "@/app/dashboard/DashboardDataContext";

type Customer = {
  id: string;
  code?: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  customer_type_id?: string;
  tags?: string[];
  notes?: string;
  credit_limit?: number;
  payment_term?: number;
  loyalty_point?: number;
  is_active?: boolean;
};

export default function CustomerServiceSection({
  unitId,
  fetchUrl,
  saveUrl,
  typesUrl,
}: {
  unitId: string;
  fetchUrl: string;
  saveUrl: string;
  typesUrl: string;
}) {
  const { user } = useDashboardData();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [types, setTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState<any>({
    code: "",
    name: "",
    phone: "",
    email: "",
    address: "",
    customer_type_id: "",
    tags: [],
    notes: "",
    credit_limit: 0,
    payment_term: 0,
  });

  const resetForm = () =>
    setForm({
      code: "",
      name: "",
      phone: "",
      email: "",
      address: "",
      customer_type_id: "",
      tags: [],
      notes: "",
      credit_limit: 0,
      payment_term: 0,
    });

  async function loadData() {
    try {
      setLoading(true);

      const res = await fetch(fetchUrl, {
        credentials: "include",
        cache: "no-store",
      });

      const json = await res.json();
      const data = Array.isArray(json) ? json : json.data || [];

      setCustomers(data);
    } catch {
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }

  async function loadTypes() {
    try {
      const res = await fetch(typesUrl, {
        credentials: "include",
      });

      const json = await res.json();
      const data = Array.isArray(json) ? json : json.data || [];

      setTypes(data);
    } catch {
      setTypes([]);
    }
  }

  useEffect(() => {
    if (!unitId) return;
    loadData();
    loadTypes();
  }, [unitId]);

  async function handleCreate() {
    if (!form.name?.trim()) return;

    await fetch(saveUrl, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        unit_uuid: unitId,
      }),
    });

    resetForm();
    setOpenForm(false);
    loadData();
  }

  async function handleDelete() {
    if (!deleteId) return;

    await fetch(`${saveUrl}/${deleteId}`, {
      method: "DELETE",
      credentials: "include",
    });

    setDeleteId(null);
    setOpenDelete(false);
    loadData();
  }

  async function handleToggle(c: Customer) {
    await fetch(`${saveUrl}/${c.id}/toggle`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        is_active: !c.is_active,
      }),
    });

    loadData();
  }

  const filtered = useMemo(() => {
    return customers.filter((x) =>
      `${x.name} ${x.phone} ${x.email}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [customers, search]);

  const totalCredit = customers.reduce(
    (a, b) => a + Number(b.credit_limit || 0),
    0
  );

  const activeCount = customers.filter((x) => x.is_active).length;

  const vipCount = customers.filter(
    (x) => Number(x.loyalty_point || 0) >= 500
  ).length;

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Customer Service PRO"
        subtitle="Enterprise CRM Intelligence Center"
        icon={<Users size={24} />}
        gradient
        className="mt-3"
        actions={
          <ActionButton icon={Plus} onClick={() => setOpenForm(!openForm)}>
            {openForm ? "Tutup Form" : "Tambah Customer"}
          </ActionButton>
        }
      />

      {/* SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard label="Total Customer" value={customers.length} icon={Users} />
        <SummaryCard label="Aktif" value={activeCount} icon={Power} />
        <SummaryCard label="VIP" value={vipCount} icon={Star} />
        <SummaryCard
          label="Total Kredit"
          value={`Rp ${totalCredit.toLocaleString("id-ID")}`}
          icon={BadgeDollarSign}
        />
      </div>

      {/* SEARCH */}
      <GlassCard className="p-4">
        <TextInput
          label="Cari Customer"
          placeholder="Nama / Phone / Email..."
          value={search}
          onChange={(v) => setSearch(String(v))}
        />
      </GlassCard>

      {/* FORM */}
      {openForm && (
        <GlassCard className="p-6 space-y-6">

          <div className="text-sm font-semibold">
            Tambah Customer Baru
          </div>

          {/* Biodata */}
          <div className="space-y-4">
            <div className="text-xs font-semibold opacity-60 uppercase">
              Biodata
            </div>

            <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
              <TextInput
                label="ID Customer"
                value={form.code}
                onChange={(v) =>
                  setForm((f: any) => ({ ...f, code: String(v) }))
                }
              />

              <TextInput
                label="Nama"
                value={form.name}
                onChange={(v) =>
                  setForm((f: any) => ({ ...f, name: String(v) }))
                }
              />

              <TextInput
                label="No HP"
                value={form.phone}
                onChange={(v) =>
                  setForm((f: any) => ({ ...f, phone: String(v) }))
                }
              />

              <TextInput
                label="Email"
                value={form.email}
                onChange={(v) =>
                  setForm((f: any) => ({ ...f, email: String(v) }))
                }
              />
            </div>

            <TextInput
              label="Alamat"
              value={form.address}
              onChange={(v) =>
                setForm((f: any) => ({ ...f, address: String(v) }))
              }
            />
          </div>

          {/* Bisnis */}
          <div className="space-y-4">
            <div className="text-xs font-semibold opacity-60 uppercase">
              Bisnis & Finansial
            </div>

            <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
              <SelectPremium
                label="Kategori"
                value={form.customer_type_id}
                onChange={(v) => {
                  const selected = types.find(
                    (x: any) => String(x.id) === String(v)
                  );

                  setForm((f: any) => ({
                    ...f,
                    customer_type_id: String(v),
                    credit_limit: selected?.credit_limit ?? 0,
                    payment_term: selected?.payment_term ?? 0,
                  }));
                }}
                options={types.map((x: any) => ({
                  label: x.name,
                  value: x.id,
                }))}
              />

              <TextInput
                label="Tags"
                value={form.tags.join(",")}
                onChange={(v) =>
                  setForm((f: any) => ({
                    ...f,
                    tags: String(v)
                      .split(",")
                      .map((x) => x.trim()),
                  }))
                }
              />

              <TextInput
                label="Limit Kredit"
                value={form.credit_limit}
                onChange={(v) =>
                  setForm((f: any) => ({
                    ...f,
                    credit_limit: Number(
                      String(v).replace(/\D/g, "")
                    ),
                  }))
                }
              />

              <TextInput
                label="Jatuh Tempo (Hari)"
                value={form.payment_term}
                onChange={(v) =>
                  setForm((f: any) => ({
                    ...f,
                    payment_term: Number(v),
                  }))
                }
              />
            </div>

            <TextAreaInput
              label="Catatan"
              value={form.notes}
              onChange={(v) =>
                setForm((f: any) => ({ ...f, notes: String(v) }))
              }
            />
          </div>

          <div className="flex gap-3">
            <ActionButton onClick={handleCreate}>
              Simpan Customer
            </ActionButton>

            <ActionButton
              variant="outline"
              onClick={() => {
                resetForm();
                setOpenForm(false);
              }}
            >
              Batal
            </ActionButton>
          </div>
        </GlassCard>
      )}

      {/* LIST */}
      <GlassCard className="p-5 space-y-4 overflow-hidden">

        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-sm">
              Customer Intelligence
            </h3>
            <p className="text-xs opacity-60 mt-1">
              Premium CRM customer database
            </p>
          </div>

          <StatusPill label="Realtime" color="blue" />
        </div>

        {/* HEADER */}
        <div
          className="grid gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider opacity-60 border-b"
          style={{
            gridTemplateColumns:
              "38px minmax(260px,1.8fr) 1fr 1.2fr 120px 90px",
          }}
        >
          <div>No</div>
          <div>Customer</div>
          <div>Phone</div>
          <div>Email</div>
          <div>Kredit</div>
          <div className="text-right">Status</div>
        </div>

        {/* BODY */}
        <div className="space-y-2">

          {loading && (
            <div className="py-10 text-center opacity-60">
              Memuat data...
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="py-10 text-center opacity-60">
              Tidak ada data customer
            </div>
          )}

          {!loading &&
            filtered.map((c, i) => (
              <div
                key={c.id}
                className="
                  group
                  grid gap-2 items-center
                  px-4 py-3 rounded-2xl
                  border border-white/10
                  hover:bg-white/5
                  hover:border-white/20
                  transition-all duration-200
                "
                style={{
                  gridTemplateColumns:
                    "38px minmax(260px,1.8fr) 1fr 1.2fr 120px 90px",
                }}
              >
                <div className="text-sm opacity-50">
                  {i + 1}
                </div>

                <div className="flex items-center gap-2 min-w-0">

                  <RowActionMenu
                    actions={[
                      {
                        label: c.is_active
                          ? "Nonaktifkan"
                          : "Aktifkan",
                        icon: <Power size={16} />,
                        onClick: () => handleToggle(c),
                      },
                      {
                        label: "Hapus",
                        icon: <Trash2 size={16} />,
                        danger: true,
                        onClick: () => {
                          setDeleteId(c.id);
                          setOpenDelete(true);
                        },
                      },
                    ]}
                  />

                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500/30 to-blue-500/30 flex items-center justify-center font-bold text-sm shrink-0">
                    {c.name?.charAt(0)}
                  </div>

                  <div className="min-w-0">
                    <div className="font-semibold truncate flex items-center gap-2">
                      {c.name}

                      {Number(c.loyalty_point || 0) >= 500 && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-300">
                          VIP
                        </span>
                      )}
                    </div>

                    <div className="text-xs opacity-50 truncate">
                      Premium Customer
                    </div>
                  </div>
                </div>

                <div className="text-sm opacity-80 truncate">
                  {c.phone || "-"}
                </div>

                <div className="text-sm opacity-70 truncate">
                  {c.email || "-"}
                </div>

                <div className="text-sm font-medium">
                  {Number(c.credit_limit || 0).toLocaleString("id-ID")}
                </div>

                <div className="flex justify-end">
                  <StatusPill active={c.is_active} />
                </div>
              </div>
            ))}
        </div>
      </GlassCard>

      {/* DELETE */}
      <BaseModal
        open={openDelete}
        onClose={() => setOpenDelete(false)}
        title="Hapus Customer?"
      >
        <div className="space-y-4">
          <div className="text-sm opacity-70">
            Data yang dihapus tidak bisa dikembalikan.
          </div>

          <div className="flex justify-end gap-3">
            <ActionButton
              variant="outline"
              onClick={() => setOpenDelete(false)}
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="destructive"
              onClick={handleDelete}
            >
              Hapus
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}