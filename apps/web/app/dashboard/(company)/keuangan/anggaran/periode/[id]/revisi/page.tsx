//===============================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\periode\[id]\revisi\page.tsx
//===============================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import axios from "@/lib/axios";
import { ArrowLeft, Wallet, Calendar, Sparkles } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */
type ExpenseCategory = { id: string; name: string };
type ExpenseType = { id: string; name: string };

type CategoryBlock = {
  category_id: string;
types: {
  id: string;              // 🔥 TAMBAH INI
  expense_type_id: string;
  name: string;
  nominal: number;
  note: string;
}[];

};

export default function RevisiAnggaranPage() {
  const router = useRouter();
  const { id: budgetId } = useParams<{ id: string }>();

  const [periodLabel, setPeriodLabel] = useState("-");
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [typesMap, setTypesMap] = useState<Record<string, ExpenseType[]>>({});
  const [blocks, setBlocks] = useState<CategoryBlock[]>([]);
  const [loading, setLoading] = useState(false);
	const [passwordTenant, setPasswordTenant] = useState("");
	const [openModal, setOpenModal] = useState(false);
	const [passwordInput, setPasswordInput] = useState("");
	const [saving, setSaving] = useState(false);


  /* ================= LOAD ================= */
  useEffect(() => {
    loadInitial();
  }, []);

  async function loadInitial() {
    // load kategori master
    const catRes = await axios.get("/company/accounting/expense-categories");
    setCategories(catRes.data);

    // load anggaran lama
    const res = await axios.get(`/company/accounting/budgets/${budgetId}`);
    const data = res.data;

    setPeriodLabel(`${data.period_month}/${data.period_year}`);

    const grouped: Record<string, CategoryBlock> = {};

    for (const item of data.items) {
      if (!grouped[item.expense_category_id]) {
        grouped[item.expense_category_id] = {
          category_id: item.expense_category_id,
          types: [],
        };
      }

			grouped[item.expense_category_id].types.push({
				id: item.id,   // 🔥 INI KUNCI NYA
				expense_type_id: item.expense_type_id,
				name: item.expense_type_name,
				nominal: Number(item.budget_amount),
				note: item.note || "",
			});
    }

    setBlocks(Object.values(grouped));
  }

  /* ================= DERIVED ================= */
  const totalBudget = useMemo(
    () =>
      blocks.reduce(
        (sum, b) =>
          sum + b.types.reduce((s, t) => s + (Number(t.nominal) || 0), 0),
        0
      ),
    [blocks]
  );

  const usedCategoryIds = blocks.map((b) => b.category_id);

  /* ================= HANDLERS ================= */
	const addCategory = async (val: string | string[]) => {
		const categoryId = Array.isArray(val) ? val[0] : val;
		if (!categoryId) return;

    if (blocks.some((b) => b.category_id === categoryId)) return;

    let types = typesMap[categoryId];

    if (!types) {
      const res = await axios.get("/company/accounting/expense-types", {
        params: { expense_category_id: categoryId },
      });
      types = res.data.data ?? res.data;
      setTypesMap((prev) => ({ ...prev, [categoryId]: types }));
    }

    setBlocks((prev) => [
      ...prev,
      {
        category_id: categoryId,
        types: types.map((t) => ({
				id: crypto.randomUUID(),	
          expense_type_id: t.id,
          name: t.name,
          nominal: 0,
          note: "",
        })),
      },
    ]);
  };

  const updateType = (
    categoryId: string,
    typeId: string,
    patch: Partial<{ nominal: number; note: string }>
  ) => {
    setBlocks((prev) =>
      prev.map((b) =>
        b.category_id === categoryId
          ? {
              ...b,
              types: b.types.map((t) =>
                t.expense_type_id === typeId ? { ...t, ...patch } : t
              ),
            }
          : b
      )
    );
  };

  const removeCategory = (categoryId: string) => {
    setBlocks((prev) => prev.filter((b) => b.category_id !== categoryId));
  };

  /* ================= SUBMIT ================= */
	const handleConfirmSave = async () => {
		const items = blocks.flatMap((b) =>
			b.types
				.filter((t) => Number(t.nominal) > 0)
				.map((t) => ({
					expense_category_id: b.category_id,
					expense_type_id: t.expense_type_id,
					budget_amount: Number(t.nominal),
					note: t.note || null,
				}))
		);

		if (items.length === 0) return;

		try {
			const res = await fetch(`/api/company/accounting/budgets/${budgetId}/revise`, {
				method: "POST",
				credentials: "include",
				headers: {
					"Content-Type": "application/json",
					"x-tenant-password": passwordInput,
				},
				body: JSON.stringify({ items }),
			});

			if (!res.ok) {
				const msg = await res.text();
				throw new Error(msg || "Revisi gagal");
			}

			alert("Revisi anggaran berhasil dibuat");
			router.replace("/dashboard/keuangan/anggaran");
		} catch (e: any) {
			alert(e.message || "Gagal membuat revisi");
		} finally {
			setPasswordInput("");
			setOpenModal(false);
		}
	};

  /* ================= UI ================= */
  return (
    <div className="w-full px-4 pb-28 space-y-8">
      <PageHeader
        title="Revisi Anggaran"
        subtitle="Buat versi baru dari struktur anggaran periode ini"
        icon={<Sparkles size={22} />}
        actions={
          <ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      <div className="grid md:grid-cols-2 gap-4">
        <SummaryCard title="Periode" value={periodLabel} icon={Calendar} accent="cyan" />
        <SummaryCard title="Total Anggaran Baru" value={`Rp ${totalBudget.toLocaleString("id-ID")}`} icon={Wallet} accent="emerald" />
      </div>

      <GlassCard className="space-y-6">
        {blocks.map((b) => {
          const category = categories.find((c) => c.id === b.category_id);
          const subtotal = b.types.reduce((s, t) => s + (Number(t.nominal) || 0), 0);

          return (
            <div key={b.category_id} className="border rounded-xl p-4 space-y-4">
              <div className="grid grid-cols-[1fr_200px_40px] gap-4 items-center">
                <div className="font-semibold px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700">
                  {category?.name}
                </div>
                <div className="text-right font-semibold text-emerald-600">
                  Rp {subtotal.toLocaleString("id-ID")}
                </div>
                <ActionButton variant="ghost" onClick={() => removeCategory(b.category_id)}>
                  ✕
                </ActionButton>
              </div>

              {b.types.map((t, i) => (
                <div key={t.expense_type_id} className="grid grid-cols-[40px_1fr_200px_1fr] gap-4 items-center">
                  <div className="text-sm text-gray-400">{i + 1}.</div>
                  <div>{t.name}</div>
                  <TextInput
                    value={t.nominal ? t.nominal.toLocaleString("id-ID") : ""}
										onChange={(v) =>
											updateType(
												b.category_id,
												t.expense_type_id,
												{ nominal: Number(String(v).replace(/\D/g, "")) }
											)
										}
                    placeholder="0"
                  />
                  <TextInput
                    value={t.note}
										onChange={(v) =>
											updateType(
												b.category_id,
												t.expense_type_id,
												{ note: String(v) }
											)
										}
                    placeholder="Keterangan"
                  />
                </div>
              ))}
            </div>
          );
        })}

        <SelectDropdown
          label="Tambah Kategori"
          value=""
          onChange={addCategory}
          options={categories.filter((c) => !usedCategoryIds.includes(c.id)).map((c) => ({ label: c.name, value: c.id }))}
        />
      </GlassCard>

      <div className="flex justify-end gap-2">
        <ActionButton variant="outline" onClick={() => router.back()}>Batal</ActionButton>
				<ActionButton
					variant="primary"
					onClick={() => setOpenModal(true)}
					disabled={loading}
				>
					Simpan Revisi
				</ActionButton>

      </div>
<BaseModal
  open={openModal}
  onClose={() => {
    setOpenModal(false);
    setPasswordInput("");
  }}
  title="Konfirmasi Revisi Anggaran"
>
  <div className="space-y-4">
    <p className="text-sm">
      Masukkan password <strong>owner</strong> untuk menyimpan revisi.
    </p>

    <TextInput
      type="password"
      label="Password Owner"
      placeholder="********"
      value={passwordInput}
      onChange={(v) => setPasswordInput(String(v))}
    />

    <div className="flex justify-end gap-2 pt-2">
      <ActionButton variant="outline" onClick={() => setOpenModal(false)}>
        Batal
      </ActionButton>

      <ActionButton
        variant="primary"
        loading={saving}
        disabled={!passwordInput.trim()}
        onClick={handleConfirmSave}
      >
        Konfirmasi & Simpan
      </ActionButton>
    </div>
  </div>
</BaseModal>

    </div>
  );
}
