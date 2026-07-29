//===================================================================================
// D:\aruna\apps\web\components\company\units\setting\MasterProductManager.tsx
//===================================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Package,
  Search,
  Trash2,
  Power,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import TextInput from "@/components/ui/forms/TextInput";
import SelectPremium from "@/components/ui/forms/SelectPremium";

type Category = {
  id: string;
  name: string;
};

type TypeItem = {
  id: string;
  name: string;
  product_category_id: string;
};

type UnitItem = {
  value: string;
  label: string;
};

type ProductItem = {
  id: string;
  name: string;
  category_id: string;
  type_id: string;
  product_unit_id: string;
  is_active?: boolean;
};

interface Props {
  unitId: string;
}

export default function MasterProductManager({ unitId }: Props) {
  const router = useRouter();

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  const [categories, setCategories] = useState<Category[]>([]);
  const [types, setTypes] = useState<TypeItem[]>([]);
  const [units, setUnits] = useState<UnitItem[]>([]);
  const [rows, setRows] = useState<ProductItem[]>([]);

  const [keyword, setKeyword] = useState("");
  const [openForm, setOpenForm] = useState(false);

  const [form, setForm] = useState({
    category_id: "",
    type_id: "",
    name: "",
    product_unit_id: "",
  });

  const setValue = (key: string, val: string) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  /* ================= LOAD ================= */
  const loadAll = async () => {
    const [a, b, c, d] = await Promise.all([
      fetch(
        `${API}/marketplace/product-categories/unit/${unitId}`,
        { credentials: "include" }
      ),
      fetch(
        `${API}/marketplace/product-types/unit/${unitId}`,
        { credentials: "include" }
      ),
      fetch(
        `${API}/tenant/unit/${unitId}/product-units/configuration`,
        { credentials: "include" }
      ),
      fetch(
        `${API}/tenant/unit/${unitId}/master-products`,
        { credentials: "include" }
      ),
    ]);

    const ca = await a.json();
    const ty = await b.json();
    const un = await c.json();
    const pr = await d.json();

    setCategories(Array.isArray(ca) ? ca : ca?.data || []);
    setTypes(Array.isArray(ty) ? ty : ty?.data || []);
    setUnits(
      (un?.data || []).map((x: any) => ({
        value: String(x.product_unit_id || x.id),
        label: x.product_unit?.name || x.name,
      }))
    );
    setRows(Array.isArray(pr) ? pr : pr?.data || []);
  };

  useEffect(() => {
    if (unitId) loadAll();
  }, [unitId]);

  /* ================= FILTER ================= */
  const filteredTypes = types.filter(
    (x) =>
      String(x.product_category_id) ===
      String(form.category_id)
  );

  const filteredRows = useMemo(() => {
    return rows.filter((x) =>
      x.name.toLowerCase().includes(keyword.toLowerCase())
    );
  }, [rows, keyword]);

  /* ================= SAVE ================= */
  const handleSave = async () => {
    const res = await fetch(
      `${API}/tenant/unit/${unitId}/master-products`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      }
    );

    if (!res.ok) {
      alert("Gagal simpan data");
      return;
    }

    setForm({
      category_id: "",
      type_id: "",
      name: "",
      product_unit_id: "",
    });

    setOpenForm(false);
    loadAll();
  };

  /* ================= UI ================= */
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Master Produk"
        subtitle="Kelola item ternak, pakan, obat, vaksin dan lainnya"
        icon={<Package size={24} />}
        gradient
        className="mt-3"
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
          icon={Plus}
          onClick={() => setOpenForm(true)}
        >
          Tambah Produk
        </ActionButton>
      )}

      {openForm && (
        <GlassCard className="p-5 space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
            <SelectPremium
              label="Kategori"
              options={categories.map((x) => ({
                value: x.id,
                label: x.name,
              }))}
              value={form.category_id}
              onChange={(v: any) => setValue("category_id", String(v))}
            />

            <SelectPremium
              label="Jenis"
              options={filteredTypes.map((x) => ({
                value: x.id,
                label: x.name,
              }))}
              value={form.type_id}
              onChange={(v: any) => setValue("type_id", String(v))}
            />

            <TextInput
              label="Nama Produk"
              value={form.name}
              onChange={(e: any) => setValue("name", e?.target?.value ?? e)}
            />

            <SelectPremium
              label="Satuan"
              options={units}
              value={form.product_unit_id}
              onChange={(v: any) => setValue("product_unit_id", String(v))}
            />
          </div>

          <div className="flex gap-2">
            <ActionButton
              variant="outline"
              onClick={() => setOpenForm(false)}
            >
              Batal
            </ActionButton>

            <ActionButton onClick={handleSave}>
              Simpan
            </ActionButton>
          </div>
        </GlassCard>
      )}

      <GlassCard className="p-5 space-y-4">
        <TextInput
          placeholder="Cari produk..."
          value={keyword}
          onChange={(e: any) =>
            setKeyword(e?.target?.value ?? e)
          }
          icon={<Search size={18} />}
        />

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 w-[60px]">
                  No
                </th>
                <th className="text-left py-3">
                  Nama
                </th>
                <th className="text-left py-3">
                  Kategori
                </th>
                <th className="text-left py-3">
                  Jenis
                </th>
                <th className="text-left py-3">
                  Satuan
                </th>
                <th className="text-left py-3">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredRows.map((row, i) => {
                const cat = categories.find(
                  (x) => x.id === row.category_id
                );

                const typ = types.find(
                  (x) => x.id === row.type_id
                );

                const unt = units.find(
                  (x) =>
                    x.value === row.product_unit_id
                );

                return (
                  <tr
                    key={row.id}
                    className="border-b"
                  >
                    <td className="py-3">
                      {i + 1}
                    </td>

                    <td className="py-3 font-medium">
                      <div className="flex items-center gap-2">
                        <RowActionMenu
                          actions={[
                            {
                              label: "Nonaktifkan",
                              icon: (
                                <Power size={16} />
                              ),
                              onClick: () => {},
                            },
                            {
                              label: "Hapus",
                              danger: true,
                              icon: (
                                <Trash2 size={16} />
                              ),
                              onClick: () => {},
                            },
                          ]}
                        />
                        {row.name}
                      </div>
                    </td>

                    <td className="py-3">
                      {cat?.name}
                    </td>

                    <td className="py-3">
                      {typ?.name}
                    </td>

                    <td className="py-3">
                      {unt?.label}
                    </td>

                    <td className="py-3">
                      <StatusPill
                        active={row.is_active !== false}
                      />
                    </td>
                  </tr>
                );
              })}

              {filteredRows.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-gray-400"
                  >
                    Belum ada data
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
