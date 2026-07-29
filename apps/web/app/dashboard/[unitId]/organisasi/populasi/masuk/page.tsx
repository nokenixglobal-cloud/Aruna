//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\populasi\masuk\page.tsx
//=================================================================================

"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowDownToLine,
  ChevronDown,
  ChevronRight,  
  PackagePlus,
  CalendarDays,
  Truck,
  Scale,
  Wallet,
  ArrowLeft,
  MoreHorizontal,
  RefreshCw,
} from "lucide-react";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import StatusPill from "@/components/ui/common/StatusPill";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

export default function PopulasiMasukPage() {
  const router = useRouter();
  const params = useParams();
  const unitId = params?.unitId as string;

  const API = process.env.NEXT_PUBLIC_API_URL;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [openForm, setOpenForm] = useState(false);
  const [openList, setOpenList] = useState(true);

  const [configs, setConfigs] = useState([]);
  const [animalCategoryId, setAnimalCategoryId] = useState("");
  const [animalTypeId, setAnimalTypeId] = useState("");
  const [productUnits, setProductUnits] = useState<any[]>([]);
  const animalCategories =
    useMemo(() => {
      const map = new Map();

      configs.forEach((c: any) => {
        if (
          c.product_category_id &&
          c.product_category_name
        ) {
          map.set(
            c.product_category_id,
            {
              value:
                c.product_category_id,
              label:
                c.product_category_name,
            }
          );
        }
      });

      return Array.from(
        map.values()
      );
    }, [configs]);

  const animalTypes =
    useMemo(() => {
      if (!animalCategoryId)
        return [];

      return configs
        .filter(
          (c: any) =>
            String(
              c.product_category_id
            ) ===
            String(
              animalCategoryId
            )
        )
        .map((c: any) => ({
          value:
            c.product_type_id,
          label:
            c.product_type_name,
        }));
    }, [
      configs,
      animalCategoryId,
    ]);

  const [sourceOptions, setSourceOptions] = useState<any[]>([]);
  const [supplierOptions, setSupplierOptions] = useState<any[]>([]);
  const [kandangOptions, setKandangOptions] = useState<any[]>([]);
  const [warehouseMaster, setWarehouseMaster] = useState<any[]>([]);
  const [galleryFiles, setGalleryFiles] = useState<any[]>([]);
  const [dokumenFiles, setDokumenFiles] = useState<any[]>([]);   

  const [rows, setRows] = useState<any[]>([]);

  const [form, setForm] = useState({
    batch_code: "",
    batch_name: "",
    source_type_id: "",
    supplier_uuid: "",
    warehouse_id: "",
    product_unit_id: "",
    entry_date: "",
    start_qty: "",
    avg_age_days: "",
    avg_weight_kg: "",
    purchase_total: "",
    transport_total: "",
    notes: "",
  });

  if (!unitId) return null;

  const setValue = (key: string, val: any) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const toNumber = (v: any) => {
    if (v === null || v === undefined)
      return 0;
    const str = String(v).trim();
    if (!str) return 0;
    if (str.includes(",")) {
      const clean = str
        .replace(/\./g, "")
        .replace(",", ".");
      const n = Number(clean);
      return isNaN(n) ? 0 : n;
    }
    const n = Number(str);
    return isNaN(n) ? 0 : n;
  };


  const formatDate = (val: any) => {
    if (!val) return "-";
    const d = new Date(val);
    const dd = String(
      d.getDate()
    ).padStart(2, "0");
    const mm = String(
      d.getMonth() + 1
    ).padStart(2, "0");
    const yyyy =
      d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  };

  
  const resetForm = () => {
    setForm({
      batch_code: "",
      batch_name: "",
      source_type_id: "",
      supplier_uuid: "",
      warehouse_id: "",
      product_unit_id: "",
      entry_date: "",
      start_qty: "",
      avg_age_days: "",
      avg_weight_kg: "",
      purchase_total: "",
      transport_total: "",
      notes: "",
    });
  };

  // ===================== LOAD MASTER =====================
  async function loadMasters() {
    try {
      const [a, b, c, d] = await Promise.all([
        fetch(`${API}/units/${unitId}/population-source-types`, {
          credentials: "include",
        }),
        fetch(`${API}/companies/suppliers`, {
          credentials: "include",
        }),
        fetch(`${API}/units/${unitId}/warehouses`, {
          credentials: "include",
        }),
        fetch(
          `${API}/tenant/unit/${unitId}/product-units/configuration`,
          {
            credentials: "include",
            cache: "no-store",
          }
        ),
      ]);

      const sourceJson = a.ok ? await a.json() : { data: [] };
      const supplierJson = b.ok ? await b.json() : { data: [] };
      const kandangJson = c.ok ? await c.json() : { data: [] };
      const unitJson = d.ok ? await d.json() : { data: [] };

      const sourceList = sourceJson?.data || [];
      const supplierList = Array.isArray(supplierJson)
        ? supplierJson
        : supplierJson?.data || [];

      const kandangList = Array.isArray(kandangJson)
        ? kandangJson
        : kandangJson?.data || [];
      setWarehouseMaster(kandangList);

      const rawUnits = unitJson?.data || unitJson || [];

      setProductUnits(
        (Array.isArray(rawUnits) ? rawUnits : []).map((u: any) => {
          const unit = u.product_unit || u.unit || u;

          return {
            value: String(
              u.product_unit_id ||
              unit?.id ||
              u.id
            ),
            label: `${unit?.name || u.name}${
              unit?.symbol || u.symbol
                ? ` (${unit?.symbol || u.symbol})`
                : ""
            }`,
          };
        })
      );

      setSourceOptions(
        sourceList.map((x: any) => ({
          label: x.name,
          value: x.id,
        }))
      );

      setSupplierOptions(
        supplierList
          .filter((x: any) => x.is_active !== false)
          .map((x: any) => ({
            label: x.name,
            value: x.supplier_uuid,
          }))
      );

      setKandangOptions(
        kandangList.map((x: any) => ({
          label: x.name,
          value: x.id,
        }))
      );
    } catch {}
  }

  //======== LOAD KATEGORI DAN TYPE =======================
  useEffect(() => {
    if (!unitId) return;

    const loadConfigs = async () => {
      try {
        const res = await fetch(
          `${API}/tenant/unit/${unitId}/product-configuration`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const json = await res.json();

        setConfigs(
          Array.isArray(json?.data)
            ? json.data
            : []
        );
      } catch (err) {
        console.error(err);
      }
    };

    loadConfigs();
  }, [unitId, API]);


  async function loadRows() {
    try {
      setLoading(true);
      const res = await fetch(`${API}/units/${unitId}/population`, {
        credentials: "include",
      });
      if (!res.ok) {
        setRows([]);
        return;
      }
      const json = await res.json();
      const list = json?.data || [];
      setRows(list);
    } finally {
      setLoading(false);
    }
  }

  async function uploadFile(
    file: File,
    type: string,
    batchId: string
  ) {
    const fd = new FormData();

    fd.append("file", file);

    await fetch(
      `${API}/upload/population-media?batchId=${batchId}&type=${type}`,
      {
        method: "POST",
        credentials: "include",
        body: fd,
      }
    );
  }

  useEffect(() => {
    loadMasters();
    loadRows();
  }, [unitId]);

  //=========== handleSave =========================//
  async function handleSave() {
    try {
      setSaving(true);

      if (overCapacity) {
        alert("Jumlah ternak melebihi kapasitas kandang");
        return;
      }

      const payload = {
        batch_code: form.batch_code,
        batch_name: form.batch_name || form.batch_code,
        animal_category_id: animalCategoryId || null,
        animal_type_id: animalTypeId || null,
        source_type_id: form.source_type_id || null,
        supplier_uuid: form.supplier_uuid || null,
        warehouse_id: form.warehouse_id || null,
        product_unit_id: form.product_unit_id || null,
        entry_date:
          form.entry_date ||
          new Date().toISOString().slice(0, 10),

        start_qty: toNumber(form.start_qty),
        avg_age_days: toNumber(form.avg_age_days),
        avg_weight_kg: toNumber(form.avg_weight_kg),
        purchase_total: toNumber(form.purchase_total),
        transport_total: toNumber(form.transport_total),

        notes: form.notes,
      };

      const res = await fetch(
        `${API}/units/${unitId}/population`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) throw new Error();

      const json = await res.json();
      const batchId = json?.data?.id;
      if (!batchId) {
        throw new Error();
      }
      // document
      if (dokumenFiles?.[0]) {
        await uploadFile(
          dokumenFiles[0],
          "document",
          batchId
        );
      }

      for (let i = 0; i < (galleryFiles || []).length; i++) {
        const file = galleryFiles[i];

        const type = file?.type?.startsWith("video/")
          ? "video"
          : i === 0
          ? "image"
          : "gallery";

        await uploadFile(
          file,
          type,
          batchId
        );
      }

      await loadRows();

      resetForm();
      setGalleryFiles([]);
      setDokumenFiles([]);
      setAnimalCategoryId("");
      setAnimalTypeId("");

    } catch {
      alert("Gagal menyimpan data");
    } finally {
      setSaving(false);
    }
  }

  const totalToday = rows.length;
  const totalMonth = rows.reduce(
    (a: number, b: any) => a + Number(b.start_qty || 0),
    0
  );

  const totalSupplier = supplierOptions.length;

  const totalValue = rows.reduce(
    (a: number, b: any) =>
      a + Number(b.purchase_total || 0),
    0
  );

  //====== TABEL ANALISA CEPAT ============= 
  const selectedUnitLabel = useMemo(() => {
    const item = productUnits.find(
      (x: any) =>
        String(x.value) ===
        String(form.product_unit_id)
    );
    if (!item) return "Unit";
    const txt = String(item.label || "");
    return txt.split(" (")[0];
  }, [productUnits, form.product_unit_id]);
  const pricePerUnit = useMemo(() => {
    const qty = toNumber(form.start_qty);
    const val =
      toNumber(form.purchase_total) +
      toNumber(form.transport_total);
    if (!qty) return 0;
    return val / qty;
  }, [form]);
  const totalWeight = useMemo(() => {
    const qty = toNumber(form.start_qty);
    const avg = toNumber(form.avg_weight_kg);
    if (!qty || !avg) return 0;
    return qty * avg;
  }, [form]);

  //====================================================
  const selectedWarehouse =
    warehouseMaster.find(
      (x: any) =>
        String(x.id).trim() ===
        String(form.warehouse_id).trim()
    ) || null;
    
  const warehouseCapacity = Number(
    selectedWarehouse?.capacity ?? 0
  );
  const currentFilled = rows
    .filter(
      (r: any) =>
        String(r.warehouse_id) ===
        String(form.warehouse_id)
    )
    .reduce(
      (a: number, b: any) =>
        a + Number(b.start_qty || 0),
      0
    );
  const remainSlot =
    warehouseCapacity - currentFilled;
  const inputQty =
    toNumber(form.start_qty);
  const afterInput =
    remainSlot - inputQty;
  const overCapacity =
    afterInput < 0;


  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Ternak Masuk"
        subtitle="Catat pembelian, kelahiran, transfer, dan penambahan populasi"
        icon={<ArrowDownToLine size={24} />}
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
          icon={PackagePlus}
          label="Masuk Hari Ini"
          value={String(totalToday)}
        />
        <SummaryCard
          icon={CalendarDays}
          label="Masuk Bulan Ini"
          value={String(totalMonth)}
        />
        <SummaryCard
          icon={Truck}
          label="Supplier Aktif"
          value={String(totalSupplier)}
        />
        <SummaryCard
          icon={Wallet}
          label="Nilai Pembelian"
          value={`Rp ${totalValue.toLocaleString("id-ID")}`}
        />
      </div>
      {!openForm && (
        <ActionButton
          onClick={() =>
            setOpenForm(true)
          }
        >
          + Tambah Data
        </ActionButton>
        )}
        {openForm && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <GlassCard className="p-5 xl:col-span-2 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">
                Input Populasi Baru
              </h3>
                <StatusPill
                  label={saving ? "Saving..." : "Ready"}
                  color={saving ? "yellow" : "green"}
                />
              </div>
              {openForm && (
                <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <TextInput
                  label="Kode Batch"
                  placeholder="BR-24004"
                  value={form.batch_code}
                  onChange={(e: any) =>
                    setValue(
                      "batch_code",
                      e?.target?.value ?? e
                    )
                  }
                />
              </div>  

              <div className="md:col-span-2">  
                <TextInput
                  label="Umur Rata-rata (hari)"
                  placeholder="0,00"
                  format="decimal2"
                  className="text-right"
                  value={form.avg_age_days}
                  onChange={(e: any) =>
                    setValue(
                      "avg_age_days",
                      e?.target?.value ?? e
                    )
                  }
                />
              </div> 

              <div className="md:col-span-2">  
                <DatePicker
                  label="Tanggal Masuk"
                  value={form.entry_date}
                  onChange={(v: any) =>
                    setValue(
                      "entry_date",
                      v?.target?.value ?? v
                    )
                  }
                />
              </div>

              <div className="md:col-span-2">  
                <SelectPremium
                  label="Sumber Masuk"
                  placeholder="Pilih sumber masuk"
                  options={sourceOptions}
                  value={form.source_type_id}
                  onChange={(v: any) =>
                    setValue(
                      "source_type_id",
                      String(v)
                    )
                  }
                />
              </div>
              
              <div className="md:col-span-2">
                <SelectPremium
                  label="Kategori"
                  placeholder="Pilih kategori"
                  options={animalCategories}
                  value={animalCategoryId}
                  onChange={(v: any) => {
                    setAnimalCategoryId(
                      String(v)
                    );
                    setAnimalTypeId("");
                  }}
                />
              </div>

              <div className="md:col-span-2">            
                <SelectPremium
                  label="Tujuan Kandang"
                  placeholder="Pilih kandang"
                  options={kandangOptions}
                  value={form.warehouse_id}
                  onChange={(v: any) =>
                    setValue(
                      "warehouse_id",
                      String(v)
                    )
                  }
                />
              </div> 

              <div className="md:col-span-2">
                <SelectPremium
                  label="Jenis"
                  placeholder="Pilih jenis"
                  options={animalTypes}
                  value={animalTypeId}
                  onChange={(v: any) =>
                    setAnimalTypeId(
                      String(v)
                    )
                  }
                />
              </div>
              
              <div className="md:col-span-2">            
                <SelectPremium
                  label="Supplier / Vendor"
                  placeholder="Pilih supplier / vendor"
                  options={supplierOptions}
                  value={form.supplier_uuid}
                  onChange={(v: any) =>
                    setValue(
                      "supplier_uuid",
                      String(v)
                    )
                  }
                />
              </div>

              <div className="md:col-span-1">  
                <TextInput
                  label="Jumlah"
                  placeholder="0,00"
                  className="text-right"
                  format="decimal2"
                  value={form.start_qty}
                  onChange={(e: any) =>
                    setValue(
                      "start_qty",
                      e?.target?.value ?? e
                    )
                  }
                />
              </div>    
    
              <div className="md:col-span-1">  
                <SelectPremium
                  label="Satuan"
                  placeholder="Pilih satuan"
                  options={productUnits}
                  value={form.product_unit_id}
                  onChange={(v: any) =>
                    setValue(
                      "product_unit_id",
                      String(v)
                    )
                  }
                />
              </div> 

              <div className="md:col-span-2">    
                <TextInput
                  label="Harga Total"
                  placeholder="0,00"
                  prefix="Rp"
                  format="decimal2"
                  className="text-right"
                  value={form.purchase_total}
                  onChange={(e: any) =>
                    setValue(
                      "purchase_total",
                      e?.target?.value ?? e
                    )
                  }
                />
              </div> 

              <div className="md:col-span-2">  
                <TextInput
                  label="Bobot Rata-rata (kg)"
                  placeholder="0,00"
                  format="decimal2"
                  className="text-right"
                  value={form.avg_weight_kg}
                  onChange={(e: any) =>
                    setValue(
                      "avg_weight_kg",
                      e?.target?.value ?? e
                    )
                  }
                />
              </div> 

              <div className="md:col-span-2">    
                <TextInput
                  label="Transportasi"
                  placeholder="0,00"
                  prefix="Rp"
                  format="decimal2"
                  className="text-right"
                  value={form.transport_total}
                  onChange={(e: any) =>
                    setValue(
                      "transport_total",
                      e?.target?.value ?? e
                    )
                  }
                />
              </div>             
            </div>
            <div className="grid grid-cols-1 gap-4">
              <UploadDocumentField
                label="Upload Document"
                value={dokumenFiles}
                onChange={(files) =>
                  setDokumenFiles(files)
                }
              />

            <UploadGalleryField
              label="Upload Foto / Video"
              files={galleryFiles}
              onChange={(files) =>
                setGalleryFiles(files)
              }
            />
            </div>
          </>
          )}          
          </GlassCard>

          <GlassCard className="p-5 h-full flex flex-col gap-4">
            <h3 className="font-semibold text-sm">
              Analisa Cepat
            </h3>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">
                Harga / {selectedWarehouse?.product_unit_name ||
                        selectedWarehouse?.product_unit_symbol ||
                        "Ekor"}
              </div>

              <div className="text-xl font-bold mt-1">
                Rp{" "}
                {pricePerUnit.toLocaleString(
                  "id-ID"
                )}
              </div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">
                Bobot Total
              </div>
              <div className="text-xl font-bold mt-1">
                {totalWeight.toLocaleString(
                  "id-ID"
                )}{" "}
                Kg
              </div>
            </div>

            <div className="rounded-2xl border p-4 space-y-2">
              <div className="text-sm font-semibold">
                {selectedWarehouse
                  ? `${selectedWarehouse.code || "-"} | ${selectedWarehouse.name || "-"}`
                  : "Belum pilih kandang"}
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Kapasitas</span>
                <span className="font-semibold">
                  {warehouseCapacity.toLocaleString("id-ID", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  {selectedUnitLabel}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Terisi</span>
                <span className="font-semibold">
                  {currentFilled.toLocaleString("id-ID", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  {selectedUnitLabel}
                </span>
              </div>

              <div className="flex justify-between text-sm border-t pt-2">
                <span className="text-gray-500">Sisa Slot</span>
                <span className="font-bold text-lg">
                  {remainSlot.toLocaleString("id-ID", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  {selectedUnitLabel}
                </span>
              </div>

              <div
                className={`text-xs font-semibold pt-2 ${
                  overCapacity
                    ? "text-red-500"
                    : "text-green-500"
                }`}
              >
                {overCapacity
                  ? "Melebihi kapasitas"
                  : "Masih tersedia"}
              </div>
            </div>
            <div className="rounded-2xl border p-4 flex items-center gap-3">
              <Scale size={18} />
              <span className="text-sm">
                Bobot ideal untuk batch umur{" "}
                {form.avg_age_days || 0} hari.
              </span>
            </div>

            <TextAreaInput
              label="Catatan"
              placeholder="Kondisi ternak sehat, vaksin awal lengkap..."
              value={form.notes}
              onChange={(e: any) =>
                setValue(
                  "notes",
                  e?.target?.value ?? e
                )
              }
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
                icon={RefreshCw}
                label="Reset Form"
                variant="secondary"
                onClick={resetForm}
              /> 

              <ActionButton
                disabled={saving || overCapacity}
                label={
                  saving
                    ? "Menyimpan..."
                    : "Simpan Data"
                }
                onClick={async () => {
                  await handleSave();
                  setOpenForm(false);
                }}
              />
            </div>            
          </GlassCard>
        </div>
      )}

      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
          <button onClick={() => setOpenList(!openList)}>
            {openList ? (
              <ChevronDown size={16} />
            ) : (
              <ChevronRight size={16} />
            )}
          </button>
            <h3 className="font-semibold text-sm">
            Riwayat Ternak Masuk
            </h3>
          </div>
          <StatusPill
            label={`${rows.length} Data Terbaru`}
            color="blue"
          />
        </div>
        {openList && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[760px]">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 w-[60px]">No</th>
                <th className="text-left py-3">Batch</th>
                <th className="text-left py-3">Sumber</th>
                <th className="text-left py-3">Jumlah</th>
                <th className="text-left py-3">Kandang</th>
                <th className="text-left py-3">Tanggal</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row: any, i: number) => (
                <tr key={row.id || i} className="border-b last:border-0">
                  <td className="py-3">{i + 1}.</td>

                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <RowActionMenu
                        actions={[
                          {
                            label: "Detail",
                            onClick: () =>
                              router.push(
                                `/dashboard/${unitId}/organisasi/populasi/${row.id}`
                              ),
                          },
                          {
                            label: "Edit",
                            onClick: () =>
                              router.push(
                                `/dashboard/${unitId}/organisasi/populasi/${row.id}/edit`
                              ),
                          },
                          {
                            label: "Hapus",
                            danger: true,
                            onClick: () => console.log("hapus"),
                          },
                        ]}
                      />
                      <span className="font-medium">{row.batch_code || "-"}</span>
                    </div>
                  </td>

                  <td className="py-3">{row.source_name || "-"}</td>

                  <td className="py-3">
                    {Number(row.start_qty || 0).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>

                  <td className="py-3">{row.warehouse_name || "-"}</td>

                  <td className="py-3">{formatDate(row.entry_date)}</td>

                  <td className="py-3">
                    <StatusPill
                      label={row.status || "Aktiv"}
                      color={
                        row.status === "ACTIVE"
                          ? "green"
                          : row.status === "DRAFT"
                          ? "yellow"
                          : "gray"
                      }
                    />
                  </td>
                </tr>
              ))}

              {!loading && rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-400">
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