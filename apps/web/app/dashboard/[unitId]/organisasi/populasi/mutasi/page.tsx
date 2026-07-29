//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\populasi\mutasi\page.tsx
//=================================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRightLeft,
  ChevronDown,
  ChevronRight,
  Building2,
  Boxes,
  CalendarDays,
  Scale,
  Save,
  RefreshCcw,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import ProductGallery from "@/components/public/product/ProductGallery";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

export default function PopulasiMutasiPage() {
  const router = useRouter();
  const params = useParams();

  const unitId = params?.unitId as string;
  const API = process.env.NEXT_PUBLIC_API_URL;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [openForm, setOpenForm] = useState(false);
  const [openList, setOpenList] = useState(true);

  const [rows, setRows] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);

  const [galleryFiles, setGalleryFiles] = useState<any[]>([]);
  const [beforeImageUrl, setBeforeImageUrl] = useState("");
  const [beforeVideoUrl, setBeforeVideoUrl] = useState("");

  const emptyForm = {
    mutation_code: "",
    population_id: "",
    batch_code: "",
    mutation_date: "",
    move_qty: "",
    product_unit_id: "",
    target_warehouse_id: "",
    reason: "",
  };

  const [form, setForm] = useState(emptyForm);

  const setValue = (key: string, val: any) =>
    setForm((p) => ({ ...p, [key]: val }));

  const resetForm = () => {
    setForm(emptyForm);
    setGalleryFiles([]);
    setBeforeImageUrl("");
    setBeforeVideoUrl("");
  };

  const toNumber = (v: any) => {
    if (v === null || v === undefined) return 0;

    const str = String(v).trim();
    if (!str) return 0;

    if (str.includes(",")) {
      const clean = str.replace(/\./g, "").replace(",", ".");
      const n = Number(clean);
      return isNaN(n) ? 0 : n;
    }

    const n = Number(str);
    return isNaN(n) ? 0 : n;
  };

  const formatDate = (val: any) => {
    if (!val) return "-";

    const d = new Date(val);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();

    return `${dd}-${mm}-${yyyy}`;
  };

  async function loadData() {
    try {
      setLoading(true);

      const [a, b, c] = await Promise.all([
        fetch(`${API}/units/${unitId}/population`, {
          credentials: "include",
        }),
        fetch(`${API}/units/${unitId}/warehouses`, {
          credentials: "include",
        }),
        fetch(`${API}/units/${unitId}/population-mutations`, {
          credentials: "include",
        }),
      ]);

      const popJson = a.ok ? await a.json() : { data: [] };
      const whJson = b.ok ? await b.json() : { data: [] };
      const hisJson = c.ok ? await c.json() : { data: [] };

      setRows(popJson?.data || []);
      setWarehouses(whJson?.data || []);
      setHistory(hisJson?.data || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!unitId) return;
    loadData();
  }, [unitId]);

  const batchOptions = rows.map((x: any) => ({
    label: `${x.batch_code || "-"} | ${x.warehouse_name || "-"}`,
    value: x.id,
  }));

  const selected = useMemo(() => {
    return (
      rows.find(
        (x: any) =>
          String(x.id) === String(form.population_id)
      ) || null
    );
  }, [rows, form.population_id]);

  useEffect(() => {
    if (!selected) return;

    setForm((p) => ({
      ...p,
      batch_code: selected.batch_code || "",
      product_unit_id: String(
        selected.product_unit_id || ""
      ),
    }));

    setBeforeImageUrl(selected.image_url || "");
    setBeforeVideoUrl(selected.video_url || "");
    setGalleryFiles([]);
  }, [selected]);

  const warehouseOptions = warehouses
    .filter(
      (x: any) =>
        String(x.id) !==
        String(selected?.warehouse_id || "")
    )
    .map((x: any) => ({
      label: x.name,
      value: x.id,
    }));

  const qtyAvailable = Number(selected?.start_qty || 0);
  const moveQty = toNumber(form.move_qty);
  const remainQty = qtyAvailable - moveQty;
  const overQty = remainQty < 0;

  const targetWarehouse =
    warehouses.find(
      (x: any) =>
        String(x.id) ===
        String(form.target_warehouse_id)
    ) || null;

  const targetCapacity = Number(
    targetWarehouse?.capacity || 0
  );

  const targetFilled = rows
    .filter(
      (x: any) =>
        String(x.warehouse_id) ===
        String(form.target_warehouse_id)
    )
    .reduce(
      (a: number, b: any) =>
        a + Number(b.start_qty || 0),
      0
    );

  const targetRemain =
    targetCapacity - targetFilled;

  const overCapacity =
    moveQty > 0 &&
    targetCapacity > 0 &&
    moveQty > targetRemain;

  const totalToday = history.length;

  const totalQty = history.reduce(
    (a: number, b: any) =>
      a + Number(b.move_qty || 0),
    0
  );

  async function handleSave() {
    try {
      setSaving(true);

      if (!selected) {
        alert("Pilih batch dulu");
        return;
      }

      if (overQty) {
        alert("Jumlah melebihi stok");
        return;
      }

      if (overCapacity) {
        alert("Kapasitas kandang tujuan tidak cukup");
        return;
      }

      const payload = {
        mutation_code: form.mutation_code,
        population_id: form.population_id,
        mutation_date:
          form.mutation_date ||
          new Date()
            .toISOString()
            .slice(0, 10),
        move_qty: moveQty,
        product_unit_id:
          form.product_unit_id,
        source_warehouse_id:
          selected.warehouse_id,
        target_warehouse_id:
          form.target_warehouse_id,
        reason: form.reason,
      };

      const res = await fetch(
        `${API}/units/${unitId}/population-mutations`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) throw new Error();

      await loadData();
      resetForm();
      setOpenForm(false);
    } catch {
      alert("Gagal menyimpan mutasi");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Mutasi Populasi"
        subtitle="Pindahkan populasi antar kandang / lokasi"
        icon={<ArrowRightLeft size={22} />}
        gradient
        className="mt-3"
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

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard
          icon={Boxes}
          label="Total Mutasi"
          value={String(totalToday)}
        />
        <SummaryCard
          icon={CalendarDays}
          label="Qty Dipindah"
          value={String(totalQty)}
        />
        <SummaryCard
          icon={Building2}
          label="Total Kandang"
          value={String(warehouses.length)}
        />
        <SummaryCard
          icon={Scale}
          label="Status"
          value={loading ? "Loading" : "Ready"}
        />
      </div>

      {!openForm && (
        <ActionButton
          onClick={() => setOpenForm(true)}
        >
          + Tambah Mutasi
        </ActionButton>
      )}

      {openForm && (
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {openForm && (
          <GlassCard className="p-5 xl:col-span-2 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">
                Form Mutasi
              </h3>

              <StatusPill
                label={
                  saving
                    ? "Saving..."
                    : "Ready"
                }
                color={
                  saving
                    ? "yellow"
                    : "green"
                }
              />
            </div>

<div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

{/* KOLOM KIRI FOTO */}
<div className="space-y-4">
  {!selected ? (
    <div className="h-[380px] rounded-3xl border border-dashed border-gray-300 bg-gray-50 flex items-center justify-center text-sm text-gray-500 text-center px-6">
      Silahkan Pilih Kode Batch
    </div>
  ) : (
    <ProductGallery
      product={{
        image_url: beforeImageUrl,
        video_url: beforeVideoUrl,
        gallery: [],
      }}
      fileBase={process.env.NEXT_PUBLIC_FILE_URL || ""}
    />
  )}
</div>

{/* KOLOM KANAN INPUT */}
<div className="space-y-4">

<TextInput
  label="Kode Mutasi"
  value={form.mutation_code}
  onChange={(e:any)=>
    setValue("mutation_code", e?.target?.value ?? e)
  }
/>

<DatePicker
  label="Tanggal Mutasi"
  value={form.mutation_date}
  onChange={(v:any)=>
    setValue("mutation_date", v?.target?.value ?? v)
  }
/>

<AutoCompleteInput
  label="Kode Batch"
  mode="local"
  options={batchOptions}
  value={form.population_id}
  valueKey="value"
  labelKey="label"
  onChange={(val:any) =>
    setValue(
      "population_id",
      String(val)
    )
  }
/>

<SelectPremium
  label="Kandang Tujuan"
  options={warehouseOptions}
  value={form.target_warehouse_id}
  onChange={(v:any)=>
    setValue("target_warehouse_id", String(v))
  }
/>

<div className="grid grid-cols-2 gap-4">

<TextInput
  label="Jumlah Dipindah"
  format="decimal2"
  className="text-right"
  value={form.move_qty}
  onChange={(e:any)=>
    setValue("move_qty", e?.target?.value ?? e)
  }
/>

<TextInput
  label="Satuan"
  readOnly
  value={
    selected?.product_unit_name ||
    selected?.product_unit_symbol ||
    "-"
  }
/>
</div>

{selected && (
<div className="grid grid-cols-2 gap-3 text-xs rounded-2xl border p-3 bg-gray-50">

<div>
<div className="text-gray-500">Kode Batch</div>
<div className="font-semibold">
{selected.batch_code || "-"}
</div>
</div>

<div>
<div className="text-gray-500">Kandang Asal</div>
<div className="font-semibold">
{selected.warehouse_name || "-"}
</div>
</div>

<div>
<div className="text-gray-500">Qty Saat Ini</div>
<div className="font-semibold">
{qtyAvailable.toLocaleString("id-ID")}
</div>
</div>

<div>
<div className="text-gray-500">Status</div>
<div className="font-semibold">
{selected.status || "-"}
</div>
</div>

</div>
)}
</div>
</div>


            {selected && (
              <GlassCard className="p-4 space-y-4">
                <h4 className="font-semibold text-sm">
                  Data Batch
                </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-0 text-sm">

                    {/* KOLOM KIRI */}
                    <div className="space-y-2 p-2 md:pr-5 md:border-r border-gray-200">

                      <div className="grid grid-cols-[130px_10px_1fr]">
                        <span>Kode Batch</span>
                        <span>:</span>
                        <span className="font-semibold">
                          {selected.batch_code || "-"}
                        </span>
                      </div>

                      <div className="grid grid-cols-[130px_10px_1fr]">
                        <span>Sumber</span>
                        <span>:</span>
                        <span className="font-semibold">
                          {selected.source_name || "-"}
                        </span>
                      </div>

                      <div className="grid grid-cols-[130px_10px_1fr]">
                        <span>Kandang Asal</span>
                        <span>:</span>
                        <span className="font-semibold">
                          {selected.warehouse_name || "-"}
                        </span>
                      </div>

                      <div className="grid grid-cols-[130px_10px_1fr]">
                        <span>Tanggal Masuk</span>
                        <span>:</span>
                        <span className="font-semibold">
                          {formatDate(selected.entry_date)}
                        </span>
                      </div>

                        <div className="grid grid-cols-[130px_10px_1fr]">
                          <span>Qty Saat Ini</span>
                          <span>:</span>
                          <span className="font-semibold">
                            {(Number(selected.current_qty || 0) / 100).toLocaleString("id-ID", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}{" "}
                            {selected.product_unit_symbol ||
                              selected.product_unit_name ||
                              "Unit"}
                          </span>
                        </div>

                      <div className="grid grid-cols-[130px_10px_1fr]">
                        <span>Status</span>
                        <span>:</span>
                        <span className="font-semibold">
                          {selected.status || "-"}
                        </span>
                      </div>

                    </div>

                    {/* KOLOM KANAN */}
                    <div className="space-y-2 p-2 md:pl-5">

                      <div className="grid grid-cols-[130px_10px_1fr]">
                        <span>Nama Batch</span>
                        <span>:</span>
                        <span className="font-semibold">
                          {selected.batch_name || "-"}
                        </span>
                      </div>

                      <div className="grid grid-cols-[130px_10px_1fr]">
                        <span>Supplier</span>
                        <span>:</span>
                        <span className="font-semibold">
                          {selected.supplier_name || "-"}
                        </span>
                      </div>

                      <div className="grid grid-cols-[130px_10px_1fr]">
                        <span>Qty Awal</span>
                        <span>:</span>
                        <span className="font-semibold">
                          {(Number(selected.start_qty || 0) / 100).toLocaleString("id-ID", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{" "}
                          {selected.product_unit_symbol ||
                            selected.product_unit_name ||
                            "Unit"}
                        </span>
                      </div>

                      <div className="grid grid-cols-[130px_10px_1fr]">
                        <span>Umur Rata-rata</span>
                        <span>:</span>
                        <span className="font-semibold">
                          {(Number(selected.avg_age_days || 0) / 100).toLocaleString("id-ID", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })} Hari
                        </span>
                      </div>

                      <div className="grid grid-cols-[130px_10px_1fr]">
                        <span>Bobot Rata-rata</span>
                        <span>:</span>
                        <span className="font-semibold">
                          {(Number(selected.avg_weight_kg || 0) / 100).toLocaleString("id-ID", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{" "}
                          {selected.product_unit_symbol ||
                            selected.product_unit_name ||
                            "Kg"}
                        </span>
                      </div>

                      <div className="grid grid-cols-[130px_10px_1fr]">
                        <span>Survival Rate</span>
                        <span>:</span>
                        <span className="font-semibold">
                          {selected.survival_rate || 0}%
                        </span>
                      </div>
                    </div>
                  </div>
              </GlassCard>
            )}
          </GlassCard>
        )}

        <GlassCard className="p-5 h-full flex flex-col gap-4">
          <div>
            <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">
            Alert Analisa
            </h3>
            <StatusPill label="Live" color="green" />
            </div>
          </div>
              <div className="rounded-2xl border p-4">
                <div className="text-xs text-gray-500">
                  Qty Tersedia
                </div>
                <div className="text-xl font-bold mt-1">
                  {qtyAvailable.toLocaleString(
                    "id-ID"
                  )}
                </div>
              </div>

              <div className="rounded-2xl border p-4">
                <div className="text-xs text-gray-500">
                  Qty Dipindah
                </div>
                <div className="text-xl font-bold mt-1">
                  {moveQty.toLocaleString(
                    "id-ID"
                  )}
                </div>
              </div>

              <div className="rounded-2xl border p-4">
                <div className="text-xs text-gray-500">
                  Sisa Setelah Mutasi
                </div>

                <div className="text-xl font-bold mt-1">
                  {remainQty.toLocaleString(
                    "id-ID"
                  )}
                </div>

                <div
                  className={`text-xs mt-2 font-semibold ${
                    overQty
                      ? "text-red-500"
                      : "text-green-500"
                  }`}
                >
                  {overQty
                    ? "Qty melebihi stok"
                    : "Qty valid"}
                </div>
              </div>

              <div className="rounded-2xl border p-4">
                <div className="text-xs text-gray-500">
                  Kandang Tujuan
                </div>

                <div className="text-lg font-bold mt-1">
                  {targetRemain.toLocaleString(
                    "id-ID"
                  )}
                </div>

                <div
                  className={`text-xs mt-2 font-semibold ${
                    overCapacity
                      ? "text-red-500"
                      : "text-green-500"
                  }`}
                >
                  {overCapacity
                    ? "Kapasitas kurang"
                    : "Masih cukup"}
                </div>
              </div>
            <TextAreaInput
              label="Alasan Mutasi"
              value={form.reason}
              onChange={(e: any) =>
                setValue(
                  "reason",
                  e?.target?.value ?? e
                )
              }
            />

<UploadGalleryField
 label="Upload Foto / Video Mutasi"
 files={galleryFiles}
 onChange={setGalleryFiles}
/>              

            <div className="mt-auto flex justify-end gap-3 flex-wrap pt-4">
              <ActionButton
                variant="outline"
                onClick={() => {
                  resetForm();
                  setOpenForm(false);
                }}
              >
                Batal
              </ActionButton>

              <ActionButton
                icon={RefreshCcw}
                variant="secondary"
                onClick={resetForm}
              >
                Reset
              </ActionButton>

              <ActionButton
                icon={Save}
                disabled={
                  saving ||
                  overQty ||
                  overCapacity
                }
                onClick={handleSave}
              >
                {saving
                  ? "Menyimpan..."
                  : "Simpan Mutasi"}
              </ActionButton>
            </div>
        </GlassCard>
      </div>
    )}

      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() =>
                setOpenList(!openList)
              }
            >
              {openList ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronRight size={16} />
              )}
            </button>

            <h3 className="font-semibold text-sm">
              Riwayat Mutasi
            </h3>
          </div>

          <StatusPill
            label={`${history.length} Data`}
            color="blue"
          />
        </div>

        {openList && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[860px]">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3">
                    No
                  </th>
                  <th className="text-left py-3">
                    Kode
                  </th>
                  <th className="text-left py-3">
                    Batch
                  </th>
                  <th className="text-left py-3">
                    Dari
                  </th>
                  <th className="text-left py-3">
                    Ke
                  </th>
                  <th className="text-left py-3">
                    Qty
                  </th>
                  <th className="text-left py-3">
                    Tanggal
                  </th>
                </tr>
              </thead>

              <tbody>
                {history.map(
                  (row: any, i: number) => (
                    <tr
                      key={row.id || i}
                      className="border-b"
                    >
                      <td className="py-3">
                        {i + 1}
                      </td>

                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <RowActionMenu
                            actions={[
                              {
                                label:
                                  "Detail",
                                onClick:
                                  () =>
                                    router.push(
                                      `/dashboard/${unitId}/organisasi/populasi/mutasi/${row.id}`
                                    ),
                              },
                            ]}
                          />
                          {row.mutation_code ||
                            "-"}
                        </div>
                      </td>

                      <td className="py-3">
                        {row.batch_code ||
                          "-"}
                      </td>

                      <td className="py-3">
                        {row.source_name ||
                          "-"}
                      </td>

                      <td className="py-3">
                        {row.target_name ||
                          "-"}
                      </td>

                      <td className="py-3">
                        {Number(
                          row.move_qty || 0
                        ).toLocaleString(
                          "id-ID"
                        )}
                      </td>

                      <td className="py-3">
                        {formatDate(
                          row.mutation_date
                        )}
                      </td>
                    </tr>
                  )
                )}

                {!loading &&
                  history.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-8 text-center text-gray-400"
                      >
                        Belum ada data
                      </td>
                    </tr>
                  )}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  );
}