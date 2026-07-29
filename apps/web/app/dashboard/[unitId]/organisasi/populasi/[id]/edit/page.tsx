//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\populasi\[id]\edit\page.tsx
//=================================================================================

"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Save,
  ArrowLeft,
  Scale,
  RefreshCcw,
} from "lucide-react";

import SelectPremium from "@/components/ui/forms/SelectPremium";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import StatusPill from "@/components/ui/common/StatusPill";
import ProductGallery from "@/components/public/product/ProductGallery";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";
import UploadField from "@/components/ui/forms/UploadField";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";

export default function EditPopulasiPage() {
  const router = useRouter();
  const params = useParams();

  const unitId = params?.unitId as string;
  const id = params?.id as string;

  const API = process.env.NEXT_PUBLIC_API_URL;
	const FILE = process.env.NEXT_PUBLIC_FILE_URL;
	const fileUrl = (url?: string) => {
		if (!url) return "";
		const clean = String(url).trim();
		if (clean.startsWith("http")) return clean;
		return `${FILE}${clean}`;
	};

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [configs, setConfigs] = useState<any[]>([]);
  const [rows, setRows] = useState<any[]>([]);
  const [warehouseMaster, setWarehouseMaster] = useState<any[]>([]);

  const [animalCategoryId, setAnimalCategoryId] = useState("");
  const [animalTypeId, setAnimalTypeId] = useState("");

  const [sourceOptions, setSourceOptions] = useState<any[]>([]);
  const [supplierOptions, setSupplierOptions] = useState<any[]>([]);
  const [kandangOptions, setKandangOptions] = useState<any[]>([]);
  const [productUnits, setProductUnits] = useState<any[]>([]);

	const [oldFotoUrl, setOldFotoUrl] = useState("");
	const [oldDocumentUrl, setOldDocumentUrl] = useState("");
	const [oldVideoUrl, setOldVideoUrl] = useState("");

  const [fotoFiles, setFotoFiles] = useState<any[]>([]);
  const [dokumenFiles, setDokumenFiles] = useState<any[]>([]);
  const [videoFiles, setVideoFiles] = useState<any[]>([]);
	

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

  const setValue = (key: string, val: any) =>
    setForm((p) => ({ ...p, [key]: val }));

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

  const animalCategories = useMemo(() => {
    const map = new Map();

    configs.forEach((c: any) => {
      if (c.product_category_id && c.product_category_name) {
        map.set(c.product_category_id, {
          value: c.product_category_id,
          label: c.product_category_name,
        });
      }
    });

    return Array.from(map.values());
  }, [configs]);

  const animalTypes = useMemo(() => {
    if (!animalCategoryId) return [];

    return configs
      .filter(
        (c: any) =>
          String(c.product_category_id) === String(animalCategoryId)
      )
      .map((c: any) => ({
        value: c.product_type_id,
        label: c.product_type_name,
      }));
  }, [configs, animalCategoryId]);

  async function loadMasters() {
    try {
      const [a, b, c, d, e] = await Promise.all([
        fetch(`${API}/units/${unitId}/population-source-types`, {
          credentials: "include",
        }),
        fetch(`${API}/companies/suppliers`, {
          credentials: "include",
        }),
        fetch(`${API}/units/${unitId}/warehouses`, {
          credentials: "include",
        }),
        fetch(`${API}/tenant/unit/${unitId}/product-units/configuration`, {
          credentials: "include",
          cache: "no-store",
        }),
        fetch(`${API}/tenant/unit/${unitId}/product-configuration`, {
          credentials: "include",
          cache: "no-store",
        }),
      ]);

      const sourceJson = a.ok ? await a.json() : { data: [] };
      const supplierJson = b.ok ? await b.json() : { data: [] };
      const kandangJson = c.ok ? await c.json() : { data: [] };
      const unitJson = d.ok ? await d.json() : { data: [] };
      const configJson = e.ok ? await e.json() : { data: [] };

      const supplierList = Array.isArray(supplierJson)
        ? supplierJson
        : supplierJson?.data || [];

      const kandangList = Array.isArray(kandangJson)
        ? kandangJson
        : kandangJson?.data || [];

      const rawUnits = unitJson?.data || unitJson || [];

      setConfigs(Array.isArray(configJson?.data) ? configJson.data : []);
      setWarehouseMaster(kandangList);

      setSourceOptions(
        (sourceJson?.data || []).map((x: any) => ({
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

      setProductUnits(
        (Array.isArray(rawUnits) ? rawUnits : []).map((u: any) => {
          const unit = u.product_unit || u.unit || u;

          return {
            value: String(u.product_unit_id || unit?.id || u.id),
            label: `${unit?.name || u.name}${
              unit?.symbol || u.symbol
                ? ` (${unit?.symbol || u.symbol})`
                : ""
            }`,
          };
        })
      );
    } catch {}
  }

  async function loadRows() {
    try {
      const res = await fetch(`${API}/units/${unitId}/population`, {
        credentials: "include",
      });

      const json = await res.json();
      setRows(json?.data || []);
    } catch {}
  }

  async function loadDetail() {
    try {
      setLoading(true);

      const res = await fetch(
        `${API}/units/${unitId}/population/${id}`,
        { credentials: "include" }
      );

      if (!res.ok) {
        alert("Data tidak ditemukan");
        router.back();
        return;
      }

      const json = await res.json();
      const d = json?.data || {};

			
      setForm({
        batch_code: d.batch_code || "",
        batch_name: d.batch_name || "",
        source_type_id: String(d.source_type_id || ""),
        supplier_uuid: d.supplier_uuid || "",
        warehouse_id: String(d.warehouse_id || ""),
        product_unit_id: String(d.product_unit_id || ""),
        entry_date: d.entry_date?.slice(0, 10) || "",
        start_qty: String(d.start_qty || ""),
        avg_age_days: String(d.avg_age_days || ""),
        avg_weight_kg: String(d.avg_weight_kg || ""),
				purchase_total: Number(d.purchase_total || 0).toLocaleString("id-ID", {
					minimumFractionDigits: 2,
					maximumFractionDigits: 2,
				}),
				transport_total: Number(d.transport_total || 0).toLocaleString("id-ID", {
					minimumFractionDigits: 2,
					maximumFractionDigits: 2,
				}),
        notes: d.notes || "",
      });

      setAnimalCategoryId(String(d.animal_category_id || ""));
      setAnimalTypeId(String(d.animal_type_id || ""));
			setOldFotoUrl(d.image_url || "");
			setOldDocumentUrl(d.document_url || "");
			setOldVideoUrl(d.video_url || "");
    } finally {
      setLoading(false);
    }
}
  useEffect(() => {
    if (!unitId || !id) return;

    (async () => {
      await loadMasters();
      await loadRows();
      await loadDetail();
    })();
  }, [unitId, id]);

  const selectedWarehouse =
    warehouseMaster.find(
      (x: any) =>
        String(x.id).trim() === String(form.warehouse_id).trim()
    ) || null;

  const warehouseCapacity = Number(
    selectedWarehouse?.capacity ?? 0
  );

  const currentFilled = rows
    .filter(
      (r: any) =>
        String(r.warehouse_id) === String(form.warehouse_id) &&
        String(r.id) !== String(id)
    )
    .reduce(
      (a: number, b: any) => a + Number(b.start_qty || 0),
      0
    );

  const inputQty = toNumber(form.start_qty);
  const remainSlot = warehouseCapacity - currentFilled;
  const afterInput = remainSlot - inputQty;
  const overCapacity = afterInput < 0;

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

  async function handleSave() {
    try {
      setSaving(true);

      if (overCapacity) {
        alert("Jumlah ternak melebihi kapasitas kandang");
        return;
      }

      const payload = {
        ...form,
        batch_name: form.batch_name || form.batch_code,
        animal_category_id: animalCategoryId || null,
        animal_type_id: animalTypeId || null,
        start_qty: toNumber(form.start_qty),
        avg_age_days: toNumber(form.avg_age_days),
        avg_weight_kg: toNumber(form.avg_weight_kg),
        purchase_total: toNumber(form.purchase_total),
        transport_total: toNumber(form.transport_total),
      };

      const res = await fetch(
        `${API}/units/${unitId}/population/${id}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) throw new Error();

      router.push(
        `/dashboard/${unitId}/organisasi/populasi/masuk`
      );
    } catch {
      alert("Gagal update data");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return null;

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Edit Populasi Masuk"
        subtitle="Ubah data ternak masuk"
        icon={<Save size={22} />}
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

<div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
  {/* LEFT CARD */}
  <GlassCard className="p-5 xl:col-span-2 space-y-5">
    {/* Header */}
    <div className="flex items-center justify-between">
      <h3 className="font-semibold text-sm">
        Form Edit Populasi
      </h3>

      <StatusPill
        label={saving ? "Saving..." : "Ready"}
        color={saving ? "yellow" : "green"}
      />
    </div>

    {/* Body */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* LEFT COLUMN */}
      <div className="space-y-4">
        {/* Gallery */}
        {!oldFotoUrl && !oldVideoUrl ? (
          <div className="h-[380px] rounded-3xl border border-dashed border-gray-300 bg-gray-50 flex items-center justify-center text-sm text-gray-500 text-center px-6">
            Belum Ada Foto / Video
          </div>
        ) : (
          <ProductGallery
            product={{
              image_url: oldFotoUrl,
              video_url: oldVideoUrl,
              gallery: [],
            }}
            fileBase={
              process.env.NEXT_PUBLIC_FILE_URL || ""
            }
          />
        )}

        {/* Bottom Left */}
        <SelectPremium
          label="Tujuan Kandang"
          options={kandangOptions}
          value={form.warehouse_id}
          onChange={(v: any) =>
            setValue("warehouse_id", String(v))
          }
        />
        <div className="grid grid-cols-2 gap-4">        
        <TextInput
          label="Umur Rata-rata"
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
        <TextInput
          label="Bobot Rata-rata"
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
      </div>

      {/* RIGHT COLUMN */}
      <div className="space-y-4">
        {/* Top Right */}
        <TextInput
          label="Kode Batch"
          value={form.batch_code}
          onChange={(e: any) =>
            setValue(
              "batch_code",
              e?.target?.value ?? e
            )
          }
        />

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

        <SelectPremium
          label="Sumber Masuk"
          options={sourceOptions}
          value={form.source_type_id}
          onChange={(v: any) =>
            setValue(
              "source_type_id",
              String(v)
            )
          }
        />

        <SelectPremium
          label="Supplier / Vendor"
          options={supplierOptions}
          value={form.supplier_uuid}
          onChange={(v: any) =>
            setValue(
              "supplier_uuid",
              String(v)
            )
          }
        />

        <SelectPremium
          label="Kategori"
          options={animalCategories}
          value={animalCategoryId}
          onChange={(v: any) => {
            setAnimalCategoryId(String(v));
            setAnimalTypeId("");
          }}
        />

        <SelectPremium
          label="Jenis"
          options={animalTypes}
          value={animalTypeId}
          onChange={(v: any) =>
            setAnimalTypeId(String(v))
          }
        />

        <div className="grid grid-cols-2 gap-4">
          <TextInput
            label="Jumlah"
            format="decimal2"
            className="text-right"
            value={form.start_qty}
            onChange={(e: any) =>
              setValue(
                "start_qty",
                e?.target?.value ?? e
              )
            }
          />

          <SelectPremium
            label="Satuan"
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

        <TextInput
          label="Harga Total"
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
        {/* Bottom Right */}
        <TextInput
          label="Transportasi"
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
  </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">
            Analisa Cepat
          </h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">
              Harga / Ekor
            </div>
            <div className="text-xl font-bold mt-1">
              Rp {pricePerUnit.toLocaleString("id-ID")}
            </div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">
              Bobot Total
            </div>
            <div className="text-xl font-bold mt-1">
              {totalWeight.toLocaleString("id-ID")} Kg
            </div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">
              Sisa Slot
            </div>

            <div className="text-xl font-bold mt-1">
              {remainSlot.toLocaleString("id-ID")}
            </div>

            <div
              className={`text-xs mt-2 font-semibold ${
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
              Bobot ideal umur {form.avg_age_days || 0} hari
            </span>
          </div>
<TextAreaInput
  label="Catatan"
  value={form.notes}
  onChange={(e:any)=>
    setValue("notes", e?.target?.value ?? e)
  }
/>

<UploadDocumentField
  label="Upload Dokumen"
  value={dokumenFiles}
  onChange={setDokumenFiles}
/>

<UploadGalleryField
  label="Upload Foto / Video"
  files={fotoFiles}
  onChange={setFotoFiles}
/>

<div className="mt-auto flex justify-end gap-3 flex-wrap pt-4">
  <ActionButton
    variant="outline"
    onClick={() => router.back()}
  >
    Batal
  </ActionButton>

  <ActionButton
    icon={RefreshCcw}
    variant="secondary"
    onClick={() => {
      setFotoFiles([]);
      setDokumenFiles([]);
      setVideoFiles([]);
    }}
  >
    Reset
  </ActionButton>

  <ActionButton
    disabled={saving || overCapacity}
    onClick={handleSave}
  >
    {saving ? "Menyimpan..." : "Update Data"}
  </ActionButton>
</div>          
        </GlassCard>
      </div>
    </div>
  );
}