//==================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\tambah\page.tsx
//==================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "@/lib/axios";

import {
ArrowLeft,
Calendar,
Wallet,
ChevronDown,
ChevronRight,
BadgePoundSterling,
Trash2,
Plus,
ChevronLeft,
Save,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";

/* ================= TYPES ================= */

type AccountingPeriod = {
id: string;
year: number;
month: number;
label: string;
status: "open" | "closed" | "prepared";
};

type ExpenseCategory = {
id: string;
name: string;
};

type ExpenseType = {
id: string;
name: string;
description?: string;
};

type CategoryBlock = {
category_id: string;
types: {
expense_type_id: string;
name: string;
nominal: number;
note: string;
}[];
};

type Entity = {
id: string;
name: string;
company_unit_uuid: string | null;
};

/* ================= UTILS ================= */

const formatRupiah = (n: number) =>
"Rp " + (n || 0).toLocaleString("id-ID");

const parseNumber = (v: string) =>
Number(v.replace(/\D/g, "")) || 0;

/* ================= PAGE ================= */

export default function TambahAnggaranPage() {

const router = useRouter();

const [periods, setPeriods] = useState<AccountingPeriod[]>([]);
const [copySource, setCopySource] = useState<string>("");
const [budgets, setBudgets] = useState<any[]>([]);

const [selectedPeriod, setSelectedPeriod] =
useState<AccountingPeriod | null>(null);

const [selectedEntity, setSelectedEntity] = useState<string>("company");
const [categories, setCategories] = useState<ExpenseCategory[]>([]);
const [typesMap, setTypesMap] = useState<Record<string, ExpenseType[]>>({});

const [entities, setEntities] = useState<Entity[]>([]);
const [blocksByEntity, setBlocksByEntity] =
useState<Record<string, CategoryBlock[]>>({});
const [customName, setCustomName] = useState("");

const [openEntities, setOpenEntities] =
useState<Record<string, boolean>>({});

const [openCategories, setOpenCategories] =
  useState<Record<string, boolean>>({});

const [name, setName] = useState("");
const [loading, setLoading] = useState(false);

/* ================= LOAD ================= */

useEffect(() => {
axios.get("/pengaturan/periode").then((res) => {
axios.get("/company/accounting/budgets").then((res) => {
  setBudgets(res.data || []);
});  
  const list = Array.isArray(res.data)
    ? res.data
    : res.data.data ?? [];
  const normalized = list.map((p: any) => ({
    ...p,
    label:
      p.label ??
      `${new Date(p.year, p.month - 1).toLocaleString(
        "id-ID",
        { month: "long" }
      )} ${p.year}`,
  }));

  const open = normalized.find(
    (p: any) => p.status === "open"
  );
  setPeriods(normalized);
  setSelectedPeriod(open ?? normalized[0] ?? null);
});

axios.get("/company-units").then((res) => {
  const list = res.data.data ?? res.data;
  const entityList: Entity[] = [
    {
      id: "company",
      name: res.data?.company_name || "Company",
      company_unit_uuid: null,
    },
    ...list.map((u: any) => ({
      id: u.unit_uuid,
      name: u.unit_name,
      company_unit_uuid: u.unit_uuid,
    })),
  ];

  setEntities(entityList);
  const blocks: any = {};
  const open: any = {};
  entityList.forEach((e) => {
    blocks[e.id] = [];
    open[e.id] = false;
  });

  setBlocksByEntity(blocks);
  setOpenEntities(open);
});

axios
  .get("/company/accounting/expense-categories")
  .then((res) => setCategories(res.data));
}, []);

/* ================= TOTAL ================= */
const entityTotals = useMemo(() => {
const totals: Record<string, number> = {};
entities.forEach((e) => {
  const blocks = blocksByEntity[e.id] || [];
  totals[e.id] = blocks.reduce(
    (sum, b) =>
      sum +
      b.types.reduce(
        (s, t) => s + (t.nominal || 0),
        0
      ),
    0
  );

});

return totals;
}, [blocksByEntity, entities]);
const grandTotal = Object.values(entityTotals)
.reduce((a, b) => a + b, 0);
const periodLabel = selectedPeriod?.label ?? "-";

const entityFilled = (entityId: string) => {
  const blocks = blocksByEntity[entityId] || [];
  return blocks.some((b: CategoryBlock) =>
    b.types.some((t) => t.nominal > 0)
  );
};

/* ================= CATEGORY ================= */
const addCategory = async (
entityId: string,
categoryId: string
) => {

const entityBlocks = blocksByEntity[entityId] || [];
if (entityBlocks.some((b) => b.category_id === categoryId))
  return;
let types = typesMap[categoryId];
if (!types) {
  const res = await axios.get(
    "/company/accounting/expense-types",
    {
      params: {
        expense_category_id: categoryId,
      },
    }
  );
  types = res.data.data ?? res.data;
  setTypesMap((prev) => ({
    ...prev,
    [categoryId]: types,
  }));
}

const newBlock: CategoryBlock = {
  category_id: categoryId,
  types: types.map((t: any) => ({
    expense_type_id: t.id,
    name: t.name,
    nominal: 0,
    note: t.description || "",
  })),
};
setBlocksByEntity((prev) => ({
  ...prev,
  [entityId]: [
    ...(Array.isArray(prev[entityId]) ? prev[entityId] : []),
    newBlock,
  ],
}));
setOpenCategories(prev => ({
  ...prev,
  [entityId + "_" + categoryId]: true
}));
};

const updateNominal = (
entityId: string,
categoryId: string,
typeId: string,
value: number
) => {
setBlocksByEntity((prev) => {
  const updated = { ...prev };
  updated[entityId] = updated[entityId].map((b) => {
    if (b.category_id !== categoryId) return b;
    return {
      ...b,
      types: b.types.map((t) =>
        t.expense_type_id === typeId
          ? { ...t, nominal: value }
          : t
      ),
    };

  });
  return updated;
});
};

const removeCategory = (
entityId: string,
categoryId: string
) => {
setBlocksByEntity((prev) => ({
  ...prev,
  [entityId]: prev[entityId].filter(
    (b) => b.category_id !== categoryId
  ),
}));
};

/* ===== CARD CUSTOME ===== */

const addCustomEntity = () => {
  if (!customName) return;

  const id = "custom_" + Date.now();

  const newEntity = {
    id,
    name: customName,
    company_unit_uuid: null
  };

  setEntities(prev => [...prev, newEntity]);

  setBlocksByEntity(prev => ({
    ...prev,
    [id]: []
  }));

  setOpenEntities(prev => ({
    ...prev,
    [id]: true
  }));

  setSelectedEntity(id);
  setCustomName("");
};

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    if (!selectedPeriod || loading) return;
    setLoading(true);

    try {

      const allocations = entities
        .map((entity) => {

          const blocks = blocksByEntity[entity.id] || [];

          const items = blocks.flatMap((b) =>
            b.types
              .filter((t) => t.nominal > 0)
              .map((t) => ({
                expense_category_id: b.category_id,
                expense_type_id: t.expense_type_id,
                budget_amount: t.nominal,
                description: t.note || null,
              }))
          );

          if (!items.length) return null;

          return {
            name: entity.name,
            company_unit_uuid: entity.company_unit_uuid,
            items
          };

        })
        .filter(Boolean);

      if (!allocations.length) {
        alert("Rincian anggaran belum diisi");
        return;
      }

      await axios.post("/company/accounting/budgets", {
        name: name || `Anggaran ${periodLabel}`,
        accounting_period_id: selectedPeriod.id,
        allocations
      });

      router.replace("/dashboard/keuangan/anggaran");

    } catch (err: any) {
      console.error(err);
      alert(err?.response?.data?.message || "Terjadi kesalahan sistem");
    } finally {
      setLoading(false);
    }
  };

/* ================= UI ================= */
  return (
  <div className="w-full px-4 pb-28 space-y-8">
    {/* MAIN */}
    <div className="col-span-9 space-y-8">
      <PageHeader
        title="Tambah Anggaran"
        subtitle="Susun anggaran berdasarkan periode"
        icon={<BadgePoundSterling size={24} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />
      <div className="relative">

        {/* SCROLL LEFT */}
        <button
          onClick={() => {
            const el = document.getElementById("summary-scroll");
            el?.scrollBy({ left: -300, behavior: "smooth" });
          }}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow rounded-full p-2"
        >
          <ChevronLeft size={18} />
        </button>

        {/* SCROLL RIGHT */}
        <button
          onClick={() => {
            const el = document.getElementById("summary-scroll");
            el?.scrollBy({ left: 300, behavior: "smooth" });
          }}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow rounded-full p-2"
        >
          <ChevronRight size={18} />
        </button>

        {/* SUMMARY CARDS */}
        <div
          id="summary-scroll"
          className="flex gap-4 overflow-x-auto px-8 scroll-smooth"
        >

          <div className="min-w-[300px]">
            <SummaryCard
              title="Periode Anggaran"
              value={periodLabel}
              icon={Calendar}
              accent="cyan"
            />
          </div>
          <div className="min-w-[300px]">
            <SummaryCard
              title="Grand Total"
              value={formatRupiah(grandTotal)}
              icon={BadgePoundSterling}
              accent="emerald"
            />
          </div>
          {entities
            .filter((e) =>
              (entityTotals[e.id] || 0) > 0 ||
              selectedEntity === "all" ||
              e.id === selectedEntity
            )
            .map((e) => (
              <div key={e.id} className="min-w-[300px]">
                <SummaryCard
                  title={e.name}
                  value={formatRupiah(entityTotals[e.id] || 0)}
                  icon={Wallet}
                  accent="emerald"
                />
              </div>
            ))}
        </div>
      </div>

      <GlassCard className="grid md:grid-cols-3 gap-6">
        <SelectDropdown
          label="Periode Anggaran"
          value={selectedPeriod?.id ?? ""}
          onChange={(id)=>
            setSelectedPeriod(periods.find(p=>p.id===id) ?? null)
          }
          options={periods.map(p=>({
            label:p.label,
            value:p.id
          }))}
        />

        <SelectDropdown
          label="Salin dari Periode (Opsional)"
          value={copySource}
          onChange={async (v: any) => {
            setCopySource(v);
            if (!v) return;
            const res = await axios.get(
              `/company/accounting/budgets/${v}/template`
            );
            const allocations = res.data.allocations || [];
            const blocks: any = {};
            allocations.forEach((alloc: any) => {
              let entityId = alloc.company_unit_uuid;
              if (!entityId) {
                const existing = entities.find(e => e.name === alloc.name);
                if (existing) {
                  entityId = existing.id;
                } else {
                  const newId = "custom_" + Date.now();
                  setEntities(prev => [
                    ...prev,
                    {
                      id: newId,
                      name: alloc.name,
                      company_unit_uuid: null
                    }
                  ]);
                  entityId = newId;
                }
              }
              blocks[entityId] = [];
              alloc.items.forEach((i: any) => {
                let block = blocks[entityId].find(
                  (b: any) => b.category_id === i.expense_category_id
                );
                if (!block) {
                  block = {
                    category_id: i.expense_category_id,
                    types: [],
                  };
                  blocks[entityId].push(block);
                }
                block.types.push({
                  expense_type_id: i.expense_type_id,
                  name: "",
                  nominal: i.budget_amount,
                  note: i.description || "",
                });
              });
            });
            setBlocksByEntity(blocks);
          }}
          options={[
            { label: "Tidak menyalin", value: "" },
            ...budgets.map((b: any) => ({
              label: `${b.name} (${b.period_month}/${b.period_year})`,
              value: b.id,
            })),
          ]}
        />
        <SelectDropdown
          label="Alokasi Anggaran"
          value={selectedEntity}
          onChange={(v:any)=>setSelectedEntity(v)}
          options={[
            { label:"Tampilkan Semua", value:"all" },
            { label:"Alokasi Custom", value:"custom" },
            ...entities.map(e=>({
              label: entityFilled(e.id) ? "✓ " + e.name : e.name,
              value: e.id
            }))
          ]}
        />
        {selectedEntity === "custom" && (
          <>
            <TextInput
              label="Nama Anggaran Custom"
              value={customName}
              onChange={(v)=>setCustomName(String(v))}
            />
            <div className="flex items-end">
              <ActionButton
                variant="secondary"
                icon={ <Plus size={24} />}
                onClick={addCustomEntity}
              >
                Tambah Alokasi
              </ActionButton>
            </div>
          </>
        )}     
      </GlassCard>

      {entities
        .filter((e) =>
          selectedEntity === "all" ||
          e.id === selectedEntity ||
          entityFilled(e.id)
        )
        .map((entity) => {
        const blocks = blocksByEntity[entity.id] || [];
        return (
          <GlassCard key={entity.id} className="space-y-6">

            <div
              className="flex justify-between items-center cursor-pointer"
              onClick={() =>
                setOpenEntities((prev) => ({
                  ...prev,
                  [entity.id]: !prev[entity.id],
                }))
              }
            >
              <div className="flex items-center gap-2">
                {openEntities[entity.id]
                  ? <ChevronDown size={18} />
                  : <ChevronRight size={18} />}
            <div className="flex justify-between w-full font-semibold">
              <span>{entity.name}</span>
            </div>
              </div>
              <div className="font-semibold text-emerald-600">
                {formatRupiah(entityTotals[entity.id] || 0)}
              </div>
            </div>

            {openEntities[entity.id] && (
              <div className="space-y-6">
              {blocks.map((b) => {
                  const category = categories.find(
                    (c) => c.id === b.category_id
                  );
                  const subtotal = b.types.reduce(
                    (s, t) => s + (t.nominal || 0),
                    0
                  );
                  return (
                    <div
                      key={b.category_id}
                      className="border rounded-xl p-4 space-y-3"
                    >
                    <div className="flex justify-between items-center">
                      <div
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() =>
                          setOpenCategories((prev) => ({
                            ...prev,
                            [entity.id + "_" + b.category_id]:
                              !prev[entity.id + "_" + b.category_id],
                          }))
                        }
                      >
                        {openCategories[entity.id + "_" + b.category_id]
                          ? <ChevronDown size={18} />
                          : <ChevronRight size={18} />}

                        <span className="font-semibold">
                          {category?.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-emerald-600 font-semibold">
                          {formatRupiah(subtotal)}
                        </span>
                      </div>
                    </div>
                      {openCategories[entity.id + "_" + b.category_id] !== false && (
                      <table className="w-full text-sm">
                      <thead className="text-gray-500">
                        <tr>
                          <th className="w-10 text-left">No</th>
                          <th className="text-left">Jenis Pengeluaran</th>
                          <th className="text-left">Keterangan</th>
                          <th className="w-52 text-right">Nominal Rp.</th>
                        </tr>
                      </thead>
                      <tbody>
                        {b.types.map((t, index) => (
                          <tr key={t.expense_type_id}>
                            <td className="text-gray-400">{index + 1}</td>
                            <td>{t.name}</td>
                            <td className="text-gray-500">
                              {t.note}
                            </td>

                            <td className="w-56 text-right">
                              <TextInput
                                className="h-9 text-right"
                                value={
                                  t.nominal
                                    ? t.nominal.toLocaleString("id-ID")
                                    : ""
                                }
                                onChange={(v) =>
                                  updateNominal(
                                    entity.id,
                                    b.category_id,
                                    t.expense_type_id,
                                    parseNumber(String(v))
                                  )
                                }
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      </table>
                      )}
                      <div className="flex justify-end">
                        <ActionButton
                          variant="outline"
                          icon={Trash2}
                          onClick={() =>
                            removeCategory(
                              entity.id,
                              b.category_id
                            )
                          }
                        >
                          Hapus Kategori
                        </ActionButton>
                      </div>
                    </div>
                  );
                })}
                <SelectDropdown
                  label="Tambah Kategori"
                  value=""
                  onChange={(v: any) =>
                    addCategory(entity.id, v)
                  }
                  options={categories
                    .filter(
                      (c) =>
                        !blocks
                          .map((b) => b.category_id)
                          .includes(c.id)
                    )
                    .map((c) => ({
                      label: c.name,
                      value: c.id,
                    }))}
                />
              </div>
            )}
          </GlassCard>
        );
      })}
      <div className="flex justify-end">
        <ActionButton
          variant="secondary"
          icon={Save}
          onClick={handleSubmit}
          disabled={loading}
        >
          Simpan Anggaran
        </ActionButton>
      </div>
    </div>
  </div>
  );
}
