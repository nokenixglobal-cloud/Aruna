//===========================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\populasi\mati\page.tsx
//===========================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Skull,
  ArrowLeft,
  AlertTriangle,
  ClipboardList,
  Activity,
  ChevronDown,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import ProductGallery from "@/components/public/product/ProductGallery";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";

type Option = {
  label: string;
  value: string;
};

export default function PopulasiMatiPage() {
  const router = useRouter();
  const params = useParams();
  const unitId = params?.unitId as string;
  const [saving, setSaving] = useState(false);

  const [openForm, setOpenForm] = useState(false);

  const [openList, setOpenList] = useState(true);
  const [batchOptions, setBatchOptions] = useState<any[]>([]);
  const [warehouseOptions, setWarehouseOptions] = useState<Option[]>([]);
  const [warehouseId, setWarehouseId] = useState("");
  const [maxQty, setMaxQty] = useState(0);
  const [rows, setRows] = useState<any[]>([]);
  const [unitLabel, setUnitLabel] = useState("Ekor");
  const [reasonOptions, setReasonOptions] = useState<Option[]>([]);
  const [methodOptions, setMethodOptions] = useState<Option[]>([]);  

  const [form, setForm] = useState({
    code: "",
    date: "",
    batch_code: "",
    qty: "",
    cause: "",
    weight: "",
    reasonId: "",
    methodId: "",    
    note: "",
    image: "",
    video: "",
    document: "",
    gallery: [],
    type: "",
    population: 0,
    created_at: "",
  });

  //=================== LOAD DATA =====================
  useEffect(() => {
    async function loadData() {
      try {
        const [batchRes, warehouseRes, reasonRes, methodRes] =
        await Promise.all([
            fetch(`/api/units/${unitId}/population`, {
              credentials: "include",
              cache: "no-store",
            }),

            fetch(
              `${process.env.NEXT_PUBLIC_API_URL}/units/${unitId}/warehouses`,
              {
                credentials: "include",
                cache: "no-store",
            }),
            fetch(`/api/units/${unitId}/product-outflow-reasons`, {
              credentials: "include",
              cache: "no-store",
            }),

            fetch(`/api/units/${unitId}/product-outflow-methods`, {
              credentials: "include",
              cache: "no-store",
            }),
          ]);

        const batchJson = await batchRes.json();
        const warehouseJson = await warehouseRes.json();
        const reasonJson = await reasonRes.json();
        const methodJson = await methodRes.json();        
        const batchRows =
          batchJson?.data || batchJson || [];
        const warehouseRows =
          warehouseJson?.data ||
          warehouseJson ||
          [];
        setWarehouseOptions(
          warehouseRows.map((x:any) => ({
            value: String(x.id),
            label: x.name,
          }))
        );
        setReasonOptions(
          (reasonJson?.data || reasonJson || []).map((x:any)=>({
            value: String(x.uuid || x.id),
            label: x.name || x.title || x.code,
          }))
        );

        setMethodOptions(
          (methodJson?.data || methodJson || []).map((x:any)=>({
            value: String(x.uuid || x.id),
            label: x.name || x.title || x.code,
          }))
        );
        setBatchOptions(
          batchRows.map((x: any) => ({
            value: x.batch_code,
            label: x.batch_code,
            id: x.id,
            uuid: x.uuid,
            warehouseId: x.warehouse_id,
            qty: x.current_qty ?? x.qty ?? x.quantity ?? 0,
            unitId: x.product_unit_id ?? x.unit_id ?? "",
            unitLabel: x.product_unit_name ?? x.unit_name ?? x.unit?.name ?? "Ekor",
            type: x.animal_type_name ?? x.type_name ?? "",
            image: x.image_url ?? x.photo ?? x.image ?? "",
            video: x.video_url ?? x.video ?? "",
            document: x.document_url ?? x.file_url ?? "",
            created_at: x.created_at ?? x.date ?? x.entry_date ?? "",
          }))
        );

      } catch (err) {
        console.log(err);
      }
    }
    if (unitId) loadData();
  }, [unitId]);

  function setField(name: string, value: any) {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }
  
  function resetForm() {
    setForm({
      code: "",
      date: "",
      batch_code: "",
      qty: "",
      cause: "",
      weight: "",
      reasonId: "",
      methodId: "",
      note: "",
      image: "",
      video: "",
      document: "",
      gallery: [],
      type: "",
      population: 0,
      created_at: "",
    });

    setWarehouseId("");
    setMaxQty(0);
    setUnitLabel("Ekor");
  }

  async function handleSave() {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      alert("Data kematian berhasil disimpan");
    }, 1000);
  }
  const qtyNum = parseFloat(
    String(form.qty || "0")
      .replace(/\./g, "")
      .replace(",", ".")
  ) || 0;
  const populationNum = Number(form.population || 0);
  const percent =
    populationNum > 0
      ? (qtyNum / populationNum) * 100
      : 0;
  const safePercent = Number.isFinite(percent)
    ? percent
    : 0;
  const remain = Math.max(
    populationNum - qtyNum,
    0
  );


  if (!unitId) return null;

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Populasi Mati"
        subtitle="Pencatatan ternak mati, penyebab, dan pengurangan populasi"
        icon={<Skull size={24} />}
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
        <SummaryCard icon={Skull} label="Mati Bulan Ini" value="26" />
        <SummaryCard icon={Activity} label="Batch Terdampak" value="8" />
        <SummaryCard icon={AlertTriangle} label="Warning Tinggi" value="2" />
        <SummaryCard icon={ClipboardList} label="Rasio Mati" value="0.61%" />
      </div>

      {!openForm && (
        <ActionButton onClick={() => setOpenForm(true)}>
          + Tambah Data
        </ActionButton>
      )}
      {openForm && (
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* LEFT */}
        <GlassCard className="p-5 xl:col-span-2 space-y-5">

        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">
            Input Data Mati
          </h3>
          <StatusPill
            label={saving ? "Saving..." : "Ready"}
            color={saving ? "yellow" : "green"}
          />
        </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Gallery */}
            <div className="space-y-4">
              <div className="space-y-4">
                {!form.batch_code ? (
                  <div className="h-[380px] rounded-3xl border border-dashed border-gray-300 bg-gray-50 flex items-center justify-center text-sm text-gray-500 text-center px-6">
                    Silahkan Pilih Kode Batch
                  </div>
                ) : (
                  <ProductGallery
                    product={{
                      image_url: form.image,
                      video_url: form.video,
                      gallery: [],
                    }}
                    fileBase={process.env.NEXT_PUBLIC_FILE_URL || ""}
                  />
                )}
              </div>
            </div>

            {/* Top Form */}
            <div className="space-y-4">
              <TextInput
                label="Kode Laporan"
                value={form.code}
                onChange={(e:any)=>
                  setField("code", e?.target?.value ?? e)
                }
              />
              <DatePicker
                label="Tanggal"
                value={form.date}
                onChange={(v:any)=>
                  setField("date", v?.target?.value ?? v)
                }
              />
              <AutoCompleteInput
                label="Kode Batch"
                mode="local"
                options={batchOptions}
                value={form.batch_code}
                valueKey="value"
                labelKey="label"
                onChange={async (val, item) => {
                  const realQty = Number(item?.qty || 0);
                  setField("batch_code", String(val || ""));
                  setField("population", realQty);
                  setField("qty", String(realQty));
                  setWarehouseId(String(item?.warehouseId || ""));
                  setMaxQty(realQty);
                  setUnitLabel(item?.unitLabel || "Ekor");
                  const { data = {} } = await (
                    await fetch(
                      `${process.env.NEXT_PUBLIC_API_URL}/units/${unitId}/population/${item?.id}`,
                      {
                        credentials: "include",
                        cache: "no-store",
                      }
                    )
                  ).json();

                  const d: any = data;

                  setField("type", d?.animal_type_name || item?.type || "-");
                  setField("created_at", d?.created_at || item?.created_at || "");
                  setField("image", item?.image || "");
                  setField("video", item?.video || "");
                  setField("document", "");
                  try {
                    const { data: d = {} } = await (
                      await fetch(
                        `${process.env.NEXT_PUBLIC_API_URL}/units/${unitId}/population/${item?.id}`,
                        { credentials: "include", cache: "no-store" }
                      )
                    ).json();
                  setField("image", d.image_url || item?.image || "");
                  setField("video", d.video_url || item?.video || "");
                  setField("document", "");
                  setUnitLabel(
                      d.product_unit_name || item?.unitLabel || "Ekor"
                    );
                  } catch {}
                }}
              />
              <SelectPremium
                label="Kandang"
                value={warehouseId}
                options={warehouseOptions}
                disabled
                onChange={(val:any) =>
                  setWarehouseId(String(val))
                }
              />

              {form.batch_code && (
                <div className="grid grid-cols-2 gap-3 text-xs rounded-2xl border p-3 bg-gray-50">
                  <div>
                    <div className="text-gray-500">Tgl Masuk</div>
                    <div className="font-semibold">
                      {form.created_at
                        ? new Date(form.created_at).toLocaleDateString("id-ID")
                        : "-"}
                    </div>
                  </div>

                  <div>
                    <div className="text-gray-500">Jenis</div>
                    <div className="font-semibold">{form.type || "-"}</div>
                  </div>

                  <div>
                    <div className="text-gray-500">Jumlah</div>
                    <div className="font-semibold">
                      {Number(form.population || 0).toLocaleString("id-ID")}
                    </div>
                  </div>

                  <div>
                    <div className="text-gray-500">Satuan</div>
                    <div className="font-semibold">{unitLabel}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SelectPremium
                label="Alasan Mati"
                value={form.reasonId}
                options={reasonOptions}
                onChange={(val: any) =>
                  setField("reasonId", String(val))
                }
              />

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">
                  Jumlah Mati ({unitLabel})
                </label>

                <div className="text-xs text-gray-500 text-right">
                  Populasi tersedia:
                  <span className="font-semibold ml-1">
                    {maxQty.toLocaleString("id-ID")} {unitLabel}
                  </span>
                </div>
              </div>

            <TextInput
              value={form.qty}
              className="text-right"
              format="decimal2"
              onChange={(e:any)=>
                setField("qty", e?.target?.value ?? e)
              }
            />
          </div>          

          <SelectPremium
            label="Metode Keluar"
            value={form.methodId}
            options={methodOptions}
            onChange={(val: any) =>
              setField("methodId", String(val))
            }
          />

          <TextInput
            label="Bobot (Kg)"
            value={form.weight}
            className="text-right"            
            format="decimal2"
            onChange={(e:any)=>
              setField("weight", e?.target?.value ?? e)
            }
          />
          </div>
        </GlassCard>

        {/* RIGHT */}
        {openForm && (
          <GlassCard className="p-5 h-full flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">
                Alert Analisa
              </h3>

              <StatusPill
                label="Live"
                color="green"
              />
            </div>

            <div className="rounded-2xl border p-4 bg-red-50">
              <div className="text-xs text-gray-500">
                Persentase Mati
              </div>

              <div className="text-2xl font-bold mt-1 text-red-600">
                {safePercent.toFixed(2)}%
              </div>
            </div>

            <div className="rounded-2xl border p-4 bg-blue-50">
              <div className="text-xs text-gray-500">
                Sisa Populasi
              </div>

              <div className="text-2xl font-bold mt-1 text-blue-600">
                {remain.toLocaleString("id-ID")} {unitLabel}
              </div>
            </div>

            <div className="rounded-2xl border p-4 text-sm font-medium">
              {safePercent >= 15
                ? "🚨 Mortalitas sangat tinggi."
                : safePercent >= 8
                ? "⚠️ Mortalitas meningkat."
                : safePercent >= 3
                ? "🟡 Perlu perhatian."
                : "🟢 Kondisi aman."}
            </div>
 
          <TextAreaInput
            label="Catatan"
            value={form.note}
            onChange={(e:any)=>
              setField("note", e?.target?.value ?? e)
            }
          />            
            <UploadDocumentField
              label="Upload Dokumen"
              onChange={(val:any)=>
                setField("document", val)
              }
            />       
            <UploadGalleryField
              label="Upload Foto / Video"
              files={form.gallery}
              onChange={(val:any)=>
                setField("gallery", val)
              }
            />       

            <div className="mt-auto flex justify-end gap-3 flex-wrap pt-4">
              <ActionButton
                variant="outline"
                onClick={()=>{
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
                label={
                  saving
                    ? "Menyimpan..."
                    : "Simpan Data"
                }
                onClick={handleSave}
              />
            </div>                     
          </GlassCard>
        )}
      </div>
    )}
      {/* TABLE */}
      <GlassCard className="p-5 pb-6 h-full flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() =>
                setOpenList(!openList)
              }
            >
              {openList
                ? <ChevronDown size={16}/>
                : <ChevronRight size={16}/>
              }
            </button>

            <h3 className="font-semibold text-sm">
              Data Kematian
            </h3>
          </div>
          <StatusPill
            label={`${rows.length} Data`}
            color="blue"
          />
        </div>

        {openList && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-sm">

              <thead>
                <tr className="border-b">
                  <th className="text-left py-3">No</th>
                  <th className="text-left py-3">Kode</th>
                  <th className="text-left py-3">Batch</th>
                  <th className="text-left py-3">Jumlah</th>
                  <th className="text-left py-3">Penyebab</th>
                  <th className="text-left py-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((row,i)=>(
                  <tr
                    key={row.id}
                    className="border-b"
                  >
                    <td className="py-3">{i+1}</td>
                    <td className="py-3 flex items-center gap-2">
                      <RowActionMenu
                        actions={[
                          { label:"Detail", onClick(){} },
                          { label:"Edit", onClick(){} },
                          { label:"Hapus", danger:true, onClick(){} },
                        ]}
                      />
                      {row.code}
                    </td>
                    <td className="py-3">{row.batch}</td>
                    <td className="py-3">{row.qty}</td>
                    <td className="py-3">{row.cause}</td>

                    <td className="py-3">
                      <StatusPill
                        label={row.status}
                        color={
                          row.status === "Selesai"
                            ? "green"
                            : "gray"
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  );
}