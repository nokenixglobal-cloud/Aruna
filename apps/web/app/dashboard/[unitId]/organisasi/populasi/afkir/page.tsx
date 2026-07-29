//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\populasi\afkir\page.tsx
//=================================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ShieldX,
  Trash2,
  BadgeDollarSign,
  Scale,
  AlertCircle,
  ClipboardList,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Plus,
  RefreshCcw,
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

type ApiItem = {
  id?: string;
  uuid?: string;
  name?: string;
  code?: string;
  title?: string;
};

export default function PopulasiAfkirPage() {
  const router = useRouter();
  const params = useParams();
  const unitId = params?.unitId as string;

  const API = process.env.NEXT_PUBLIC_API_URL;
  const FILE =
    process.env.NEXT_PUBLIC_FILE_URL || "";

  const fileUrl = (url?: string) => {
    if (!url) return "";
    if (String(url).startsWith("http"))
      return url;

    return `${FILE}${url}`;
  };  

  const [saving, setSaving] = useState(false);
  const [loadingMaster, setLoadingMaster] = useState(true);

  const [openForm, setOpenForm] = useState(false);
  const [openList, setOpenList] = useState(true);

  const [warehouseOptions, setWarehouseOptions] = useState<Option[]>([]);
  const [warehouseMaster, setWarehouseMaster] = useState<any[]>([]);
  const [configs, setConfigs] = useState<any[]>([]);
  const [animalTypeId, setAnimalTypeId] = useState("");
  const [maxQty, setMaxQty] = useState(0);
  const [qtyError, setQtyError] = useState("");

  const [batchOptions, setBatchOptions] = useState<any[]>([]);
  const [unitOptions, setUnitOptions] = useState<Option[]>([]);
  const [reasonOptions, setReasonOptions] = useState<Option[]>([]);
  const [methodOptions, setMethodOptions] = useState<Option[]>([]);
  const [paymentOptions, setPaymentOptions] = useState<Option[]>([]);
  const [cashOptions, setCashOptions] = useState<Option[]>([]);

  const [form, setForm] = useState({
    code: "",
    date: "",
    batch_code: "",
    warehouseId: "",
    created_at: "",
    type: "",
    population: 0,    
    qty: "",
    unitId: "",
    weight: "",
    reasonId: "",
    methodId: "",
    amount: "",
    paymentMethodId: "",
    cashAccountId: "",
    beforeImage: null,
    beforeVideo: null,
    beforeImageUrl: "",
    beforeVideoUrl: "",
    documentFile: null,    
    gallery: [],
    note: "",
  });

  const animalTypes = useMemo(() => {
    if (!form.warehouseId) return [];

    const selectedWarehouse =
      warehouseMaster.find(
        (x: any) =>
          String(x.id) ===
          String(form.warehouseId)
      );

    const categoryName =
      selectedWarehouse?.animal_category;

    if (!categoryName) return [];

    return configs
      .filter(
        (x: any) =>
          String(x.product_category_name)
            .toLowerCase() ===
          String(categoryName)
            .toLowerCase()
      )
      .map((x: any) => ({
        value: String(x.product_type_id),
        label: x.product_type_name,
        unitId: String(
          x.product_unit_id
        ),
      }));
  }, [
    form.warehouseId,
    warehouseMaster,
    configs,
  ]);


  if (!unitId) return null;
  const rows = [
    {
      id: 1,
      kode: "AF-24001",
      kandang: "Kandang A",
      jumlah: 40,
      alasan: "Tidak Produktif",
      bobot: "82 Kg",
      nilai: "Rp 12.400.000",
      status: "Selesai",
    },
    {
      id: 2,
      kode: "AF-24002",
      kandang: "Kandang C",
      jumlah: 18,
      alasan: "Cacat Fisik",
      bobot: "31 Kg",
      nilai: "Rp 3.100.000",
      status: "Verifikasi",
    },
    {
      id: 3,
      kode: "AF-24003",
      kandang: "Kandang D",
      jumlah: 9,
      alasan: "Usia Tua",
      bobot: "27 Kg",
      nilai: "Rp 2.200.000",
      status: "Draft",
    },
  ];

  function normalizeOptions(data: ApiItem[]): Option[] {
    return (data || []).map((item) => ({
      value: String(item.uuid || item.id || ""),
      label:
        item.name ||
        item.title ||
        item.code ||
        item.uuid ||
        item.id ||
        "-",
    }));
  }

  async function fetchJson(url: string) {
    try {
      const res = await fetch(url, {
        credentials: "include",
        cache: "no-store",
      });

      if (!res.ok) return [];

      return await res.json();
    } catch {
      return [];
    }
  }

  // ================= LOAD MASTER =================
  useEffect(() => {
    let mounted = true;

    async function loadMasters() {
      try {
        setLoadingMaster(true);

        const [
          warehouseJson,
          units,
          batches,
          reasons,
          methods,
          payments,
          cashAccounts,
        ] = await Promise.all([
          fetch(`${API}/units/${unitId}/warehouses`, {
            credentials: "include",
            cache: "no-store",
          }).then((r) => r.json()),

          fetch(`${API}/tenant/unit/${unitId}/product-units/configuration`, {
            credentials: "include",
            cache: "no-store",
          }).then((r) => r.json()),
          fetchJson(`/api/units/${unitId}/population`),
          fetchJson(`/api/units/${unitId}/product-outflow-reasons`),
          fetchJson(`/api/units/${unitId}/product-outflow-methods`),
          fetchJson(`/api/units/${unitId}/payment-methods`),
          fetchJson(
            `${process.env.NEXT_PUBLIC_API_URL}/company-units/${unitId}`
          ),
        ]);

        if (!mounted) return;

        const warehouseList = Array.isArray(warehouseJson)
          ? warehouseJson
          : warehouseJson?.data || [];

        setWarehouseMaster(warehouseList);

        setWarehouseOptions(
          warehouseList.map((x: any) => ({
            value: String(x.id),
            label: x.name,
          }))
        );

        const rawUnits = units?.data || units || [];

        setUnitOptions(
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
        setReasonOptions(normalizeOptions(reasons));
        setMethodOptions(normalizeOptions(methods));
        setPaymentOptions(
          (cashAccounts?.data?.payment_methods || []).map((item: any) => ({
            value: String(item.id),
            label: item.name,
          }))
        );
        setCashOptions(
          (cashAccounts?.data?.bank_accounts || []).map((item: any) => ({
            value: String(item.id),
            label: `${item.accountName}${
              item.accountHolderName
                ? ` - ${item.accountHolderName}`
                : ""
            }`,
          }))
        );
        const batchList = batches?.data || batches || [];

        setBatchOptions(
          batchList.map((x:any) => ({
            value: x.batch_code,
            label: x.batch_code,
            id: x.id,
            uuid: x.id,
            warehouseId: x.warehouse_id,
            animalTypeId: x.animal_type_id,
            qty: x.current_qty,
            unitId: x.product_unit_id,
            unitLabel: x.product_unit_name,
            created_at: x.created_at,
            type: x.animal_type_name,
            category: x.animal_category_name,
          }))
        );   

      } catch (error) {
        console.error(error);
      } finally {
        if (mounted) setLoadingMaster(false);
      }
    }

    loadMasters();

    return () => {
      mounted = false;
    };
  }, [unitId, API]);

  //======================== LOAD JENIS ANIMAL ================
  useEffect(() => {
    async function loadConfigs() {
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
      } catch {}
    }
    if (unitId) loadConfigs();
  }, [unitId, API]);


  function setField(name: string, value: any) {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function resetForm() {
    setForm({
      code: "",
      batch_code: "",
      date: "",
      warehouseId: "",
      created_at: "",
      type: "",
      population: 0,      
      qty: "",
      unitId: "",
      weight: "",
      reasonId: "",
      methodId: "",
      amount: "",
      paymentMethodId: "",
      cashAccountId: "",
      beforeImage: null,
      beforeVideo: null,
      beforeImageUrl: "",
      beforeVideoUrl: "",
      documentFile: null,      
      gallery: [],
      note: "",
    });
    setAnimalTypeId("");
    setMaxQty(0);
  }

  async function handleSave() {
    try {
      if (Number(form.qty || 0) > maxQty) {
        alert("Jumlah afkir melebihi stok batch");
        return;
      }      
      setSaving(true);

      await fetch(`/api/units/${unitId}/population-culling`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: form.code,
          batch_code: form.batch_code,
          date: form.date,
          warehouseId: form.warehouseId,
          animal_type_id: animalTypeId || null,
          quantity: Number(form.qty || 0),
          unitId: form.unitId,
          totalWeightKg: weightNum,
          reasonId: form.reasonId,
          outflowMethodId: form.methodId,
          amount: Number(form.amount || 0),
          paymentMethodId: form.paymentMethodId,
          cashAccountId: form.cashAccountId,
          note: form.note,
        }),
      });

      resetForm();
      setOpenForm(false);
    } finally {
      setSaving(false);
    }
  }

  const readyLabel = useMemo(
    () => (loadingMaster ? "Loading..." : "Ready"),
    [loadingMaster]
  );

  const qtyNum = parseFloat(
    String(form.qty || 0).replace(/\./g, "").replace(",", ".")
  ) || 0;
  const amountNum = parseFloat(
    String(form.amount || 0).replace(/\./g, "").replace(",", ".")
  ) || 0;
  const weightNum = parseFloat(
    String(form.weight || 0).replace(/\./g, "").replace(",", ".")
  ) || 0;
  const valuePerHead = qtyNum > 0 ? amountNum / qtyNum : 0;
  const avgWeightPerHead =
    qtyNum > 0 ? weightNum / qtyNum : 0;
  const cullingPercent =
    maxQty > 0 ? (qtyNum / maxQty) * 100 : 0;
  const remainPopulation =
    maxQty - qtyNum > 0 ? maxQty - qtyNum : 0;
  const pricePerKg =
    weightNum > 0
      ? amountNum / weightNum
      : 0;
  const selectedWarehouse =
    warehouseMaster.find(
      (x: any) =>
        String(x.id) === String(form.warehouseId)
    ) || null;

  const warehouseCapacity = Number(
    selectedWarehouse?.capacity || 0
  );

  const currentFilled = Number(
    selectedWarehouse?.isi || 0
  );

  const remainSlot = Number(
    selectedWarehouse?.sisa_slot || 0
  );

  const selectedUnitLabel =
    unitOptions.find(
      (x) => String(x.value) === String(form.unitId)
    )?.label || "Ekor";
  const unitLabel = selectedUnitLabel;
  
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Afkir Populasi"
        subtitle="Seleksi ternak tidak produktif, tua, cacat, atau keluar siklus"
        icon={<ShieldX size={24} />}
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
        <SummaryCard icon={Trash2} label="Afkir Bulan Ini" value="112" />
        <SummaryCard icon={Scale} label="Bobot Total" value="2.4 Ton" />
        <SummaryCard
          icon={BadgeDollarSign}
          label="Nilai Realisasi"
          value="Rp 34 Jt"
        />
        <SummaryCard icon={ClipboardList} label="Rasio Afkir" value="0.89%" />
      </div>

      {!openForm && (
        <ActionButton onClick={() => setOpenForm(true)}>
          + Tambah Data
        </ActionButton>
      )}

      {openForm && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <GlassCard className="p-5 xl:col-span-2 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">Input Afkir Baru</h3>

              <StatusPill
                label={saving ? "Saving..." : readyLabel}
                color={
                  saving
                    ? "yellow"
                    : loadingMaster
                    ? "yellow"
                    : "green"
                }
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="space-y-4">           
                <div className="space-y-4">
                  {!form.batch_code ? (
                    <div className="h-[380px] rounded-3xl border border-dashed border-gray-300 bg-gray-50 flex items-center justify-center text-sm text-gray-500 text-center px-6">
                      Silahkan Pilih Kode Batch
                    </div>
                  ) : (
                    <ProductGallery
                      product={{
                        image_url: form.beforeImageUrl,
                        video_url: form.beforeVideoUrl,
                        gallery: [],
                      }}
                      fileBase={process.env.NEXT_PUBLIC_FILE_URL || ""}
                    />
                  )}
                </div>     
              </div>   

            <div className="space-y-4">
              <TextInput
                label="Kode Afkir"
                placeholder="AF-24004"
                value={form.code}
                onChange={(e: any) =>
                  setField(
                    "code",
                    e?.target?.value ?? e
                  )
                }
              />

              <DatePicker
                label="Tanggal Afkir"
                value={form.date}
                onChange={(val: any) =>
                  setField("date", val?.target?.value ?? val)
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
                  setField("warehouseId", String(item?.warehouseId || ""));
                  setField("unitId", String(item?.unitId || ""));
                  setField("qty", String(realQty));

                  setField("population", realQty);
                  setField("created_at", item?.created_at || "");
                  setField("type", item?.type || "");                  
                  setAnimalTypeId(String(item?.animalTypeId || ""));
                  setMaxQty(realQty);
                  setQtyError("");

                  try {
                    const res = await fetch(
                      `${API}/units/${unitId}/population/${item?.id}`,
                      {
                        credentials: "include",
                        cache: "no-store",
                      }
                    );

                    const json = await res.json();
                    const d = json?.data || {};

                    setForm((prev) => ({
                      ...prev,
                    beforeImageUrl: d.image_url || "",
                    beforeVideoUrl: d.video_url || "",
                    documentUrl: d.document_url || "",
                    type: d.animal_type_name || item?.type || "-",
                    }));
                  } catch {}
                }}
              />

              <SelectPremium
                label="Kandang"
                value={form.warehouseId}
                disabled={!form.batch_code}
                options={warehouseOptions}
                onChange={(val: any) =>
                  setField("warehouseId", String(val))
                }
              />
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
                      <div className="font-semibold">
                        {form.batch_code ? unitLabel : "-"}
                      </div>
                  </div>
                </div>
                <div className="grid grid-cols-[1fr_auto] gap-2 items-end">
                  <SelectPremium
                    label="Alasan Afkir"
                    value={form.reasonId}
                    options={reasonOptions}
                    onChange={(val: any) =>
                      setField("reasonId", String(val))
                    }
                  />

                  <ActionButton
                    type="button"
                    variant="secondary"
                    icon={Plus}
                    className="h-[42px] px-3"
                    onClick={() =>
                      router.push(
                        `/dashboard/${unitId}/organisasi/pengaturan/alasan-produk-afkir`
                      )
                    }
                  />
                </div>            
              </div>

              <div className="grid grid-cols-[1fr_auto] gap-2 items-end">
                <SelectPremium
                  label="Metode Keluar"
                  value={form.methodId}
                  options={methodOptions}
                  onChange={(val: any) =>
                    setField("methodId", String(val))
                  }
                />
                <ActionButton
                  type="button"
                  variant="secondary"
                  icon={Plus}
                  className="h-[42px] px-3"
                  onClick={() =>
                    router.push(
                      `/dashboard/${unitId}/organisasi/pengaturan/metode-produk-keluar`
                    )
                  }
                />
              </div>

              <SelectPremium
                label="Metode Pembayaran"
                value={form.paymentMethodId}
                options={paymentOptions}
                onChange={(val: any) =>
                setField("paymentMethodId", String(val))
                }
              />

              <TextInput
                label="Bobot Total (Kg)"
                placeholder="0,00"
                className="text-right"
                format="decimal2"
                value={form.weight}
                onChange={(e: any) =>
                  setField(
                    "weight",
                    e?.target?.value ?? e
                  )
                }
              />

              <SelectPremium
                label="Akun Kas"
                value={form.cashAccountId}
                options={cashOptions}
                onChange={(val: any) =>
                setField("cashAccountId", String(val))
                }
              />

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-1">
                  <TextInput
                    label="Jumlah"
                    placeholder="0,00"
                    className="text-right"
                    format="decimal2"
                    value={form.qty}
                    onChange={(e: any) => {
                      const val = e?.target?.value ?? e;
                      const num = Number(val || 0);

                      if (num > maxQty) {
                        setField("qty", String(maxQty)); // atau ganti "0"
                        setQtyError(
                          `Jumlah afkir melebihi batas. Nilai dikembalikan ke ${maxQty.toLocaleString("id-ID")}.`
                        );
                        return;
                      }

                      if (num <= 0 && val !== "") {
                        setField("qty", "0");
                        setQtyError(
                          "Jumlah afkir minimal 1."
                        );
                        return;
                      }

                      setField("qty", val);
                      setQtyError("");
                    }}
                  />

                  <div className="text-xs text-gray-500 mt-1">
                    Populasi tersedia:{" "}
                    <span className="font-semibold">
                      {maxQty.toLocaleString("id-ID")}
                    </span>
                  </div>

                  {qtyError && (
                    <div className="text-xs text-red-500 mt-1 font-medium">
                      {qtyError}
                    </div>
                  )}
                </div>

                <div className="col-span-1">
                <TextInput
                  label="Satuan"
                  value={form.batch_code ? unitLabel : ""}
                  disabled
                />
                </div>
              </div> 

              <TextInput
                label="Nilai Jual / Nilai Sisa"
                placeholder="0,00"
                prefix="Rp"
                format="decimal2"
                className="text-right"
                value={form.amount}
                onChange={(e: any) =>
                  setField(
                    "amount",
                    e?.target?.value ?? e
                  )
                }
              />
            </div>
          </GlassCard>

          <GlassCard className="p-5 h-full flex flex-col gap-4">
            <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">
              Alert Analisa
            </h3>
            <StatusPill label="Live" color="green" />
            </div>
            <div className="grid grid-cols-2 gap-3">

              <div className="rounded-2xl border p-4">
                <div className="text-xs text-gray-500">
                  Nilai / {selectedUnitLabel}
                </div>
                <div className="text-lg font-bold mt-1">
                  Rp {valuePerHead.toLocaleString("id-ID")}
                </div>
              </div>

              <div className="rounded-2xl border p-4">
                <div className="text-xs text-gray-500">
                  Bobot / {selectedUnitLabel}
                </div>
                <div className="text-lg font-bold mt-1">
                  {avgWeightPerHead.toLocaleString("id-ID")} Kg
                </div>
              </div>

              <div className="rounded-2xl border p-4">
                <div className="text-xs text-gray-500">
                  Harga / Kg
                </div>
                <div className="text-lg font-bold mt-1">
                  Rp {pricePerKg.toLocaleString("id-ID")}
                </div>
              </div>

              <div className="rounded-2xl border p-4">
                <div className="text-xs text-gray-500">
                  Sisa Batch
                </div>
                <div className="text-lg font-bold mt-1">
                  {remainPopulation.toLocaleString("id-ID")}
                </div>
              </div>

            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">
                Persentase Afkir
              </div>

              <div className="text-xl font-bold mt-1">
                {cullingPercent.toFixed(2)}%
              </div>

              <div className="w-full h-2 bg-gray-200 rounded-full mt-3 overflow-hidden">
                <div
                  className="h-full bg-red-500 rounded-full"
                  style={{
                    width: `${Math.min(cullingPercent, 100)}%`,
                  }}
                />
              </div>
            </div>

            <div className="rounded-2xl border p-4 text-sm">
              {cullingPercent > 20
                ? "Afkir sangat tinggi, perlu evaluasi batch."
                : cullingPercent > 10
                ? "Afkir moderat, pantau performa."
                : "Afkir masih dalam batas aman."}
            </div>
            <TextAreaInput
              label="Catatan"
              placeholder="Afkir berdasarkan evaluasi performa mingguan..."
              value={form.note}
              onChange={(e: any) =>
                setField("note", e.target.value)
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
                onClick={() => {
                  resetForm();
                  setOpenForm(false);
                }}
              >
                Batal
              </ActionButton>

              <ActionButton
                icon={RefreshCcw}
                label="Reset Form"
                variant="secondary"
                onClick={resetForm}
              />

              <ActionButton
                label={
                  saving ? "Menyimpan..." : "Simpan Data"
                }
                disabled={saving}
                onClick={handleSave}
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
              Riwayat Afkir
            </h3>
          </div>

          <StatusPill
            label={`${rows.length} Data Terbaru`}
            color="blue"
          />
        </div>

        {openList && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 w-[60px]">
                    No
                  </th>
                  <th className="text-left py-3">
                    Kode
                  </th>
                  <th className="text-left py-3">
                    Kandang
                  </th>
                  <th className="text-left py-3">
                    Jumlah
                  </th>
                  <th className="text-left py-3">
                    Alasan
                  </th>
                  <th className="text-left py-3">
                    Bobot
                  </th>
                  <th className="text-left py-3">
                    Nilai
                  </th>
                  <th className="text-left py-3">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {rows.map((row, i) => (
                  <tr
                    key={row.id}
                    className="border-b last:border-0"
                  >
                    <td className="py-3">
                      {i + 1}.
                    </td>

                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <RowActionMenu
                          actions={[
                            {
                              label: "Detail",
                              onClick: () => {},
                            },
                            {
                              label: "Edit",
                              onClick: () => {},
                            },
                            {
                              label: "Hapus",
                              danger: true,
                              onClick: () => {},
                            },
                          ]}
                        />
                        <span className="font-medium">
                          {row.kode}
                        </span>
                      </div>
                    </td>

                    <td className="py-3">
                      {row.kandang}
                    </td>
                    <td className="py-3">
                      {row.jumlah}
                    </td>
                    <td className="py-3">
                      {row.alasan}
                    </td>
                    <td className="py-3">
                      {row.bobot}
                    </td>
                    <td className="py-3">
                      {row.nilai}
                    </td>

                    <td className="py-3">
                      <StatusPill
                        label={row.status}
                        color={
                          row.status === "Selesai"
                            ? "green"
                            : row.status ===
                              "Verifikasi"
                            ? "yellow"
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