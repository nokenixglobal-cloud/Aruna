//=======================================================================
// D:\aruna\apps\web\components\company\units\assembled\AssembledEdit.tsx
//=======================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Layers,
  ArrowLeft,
  Save,
  Loader2,
  AlertTriangle,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import BaseModal from "@/components/modals/BaseModal";
import SmartImage from "@/components/ui/common/SmartImage";
import { addAbortListener } from "stream";

/* ======================================================================== */

type Props = {
  unitId: string;
  assembledId: string;
};

type CostType = "amount" | "percent";

type MaterialRow = {
  id: string;
  product_id: string | null;
  variant_id?: string | null;
  quantity: number;
  cost_per_unit: number;
  unit_name: string;
  name?: string;
};

type ProductUnit = {
  id: string;
  name: string;
  symbol?: string | null;
  product_unit_id?: string;
};

type Config = {
  product_type_id: string;
  product_type_name: string;
  product_category_id?: string | null;
  product_category_name?: string | null;
};

/* ======================================================================== */

export default function AssembledEdit({
  unitId,
  assembledId,
}: Props) {
  const router = useRouter();

  const API = (
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api"
  ).replace(/\/api$/, "");

  /* ================= MASTER ================= */

  const [configs, setConfigs] = useState<Config[]>([]);
  const [productUnits, setProductUnits] = useState<ProductUnit[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  /* ================= LOADING ================= */

  const [loadingPage, setLoadingPage] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pricingUnit, setPricingUnit] = useState("");
  const [coefInputs, setCoefInputs] = useState<Record<string, string>>({});
  const [costInputs, setCostInputs] = useState<Record<string, string>>({});

  /* ================= FORM ================= */

  const [categoryId, setCategoryId] = useState("");
  const [productTypeId, setProductTypeId] = useState("");
  const [baseUnit, setBaseUnit] = useState("");

  const [sku, setSku] = useState("");
  const [barcode, setBarcode] = useState("");
  const [slug, setSlug] = useState(""); 
  const [name, setName] = useState("");

  const [shortDescription, setShortDescription] =
    useState("");
  const [description, setDescription] = useState("");

  const [materials, setMaterials] = useState<
    MaterialRow[]
  >([]);

  const [gallery, setGallery] = useState<File[]>([]);
  const [oldImages, setOldImages] = useState<any[]>([]);

  /* ================= COST ================= */

  const [overheadValue, setOverheadValue] =
    useState(0);
  const [overheadType, setOverheadType] =
    useState<CostType>("amount");

  const [laborValue, setLaborValue] = useState(0);
  const [laborType, setLaborType] =
    useState<CostType>("amount");

  const [profitValue, setProfitValue] =
    useState(0);
  const [profitType, setProfitType] =
    useState<CostType>("amount");

  const [confirmOpen, setConfirmOpen] =
    useState(false);

  /* ======================================================================== */

  const safe = (n: number) =>
    isNaN(n) || n < 0 ? 0 : n;

  const calcCost = (
    base: number,
    value: number,
    type: CostType
  ) => (type === "percent" ? (base * value) / 100 : value);

  /* ================= LOAD ================= */
  useEffect(() => {
    if (!unitId || !assembledId) return;

    const load = async () => {
      try {
        setLoadingPage(true);

        const [configRes, unitRes, productsRes, detailRes] = await Promise.all([
          fetch(`${API}/api/tenant/unit/${unitId}/product-configuration`, { credentials: "include" }).then(r => r.json()),
          fetch(`${API}/api/tenant/unit/${unitId}/product-units/configuration`, { credentials: "include" }).then(r => r.json()),
          fetch(`${API}/api/products?unit_uuid=${unitId}`, { credentials: "include" }).then(r => r.json()),
          fetch(
            `${API}/api/assembled-products/${assembledId}?unit_uuid=${unitId}`,
            {
              credentials: "include",
            }
          ).then((r) => r.json()),
        ]);

        setConfigs(configRes?.data || []);
        setProductUnits(unitRes?.data || []);
        setProducts(productsRes?.data || []);

        const d = detailRes?.data?.data || detailRes?.data || {};

        setPricingUnit(
          d.pricing_unit_id
            ? String(d.pricing_unit_id)
            : d.product_unit_id
            ? String(d.product_unit_id)
            : ""
        );

        const typeId = String(d.product_type_id || "");
        const foundType = (configRes?.data || []).find(
          (x: any) => String(x.product_type_id) === typeId
        );

        setCategoryId(
          foundType?.product_category_id
            ? String(foundType.product_category_id)
            : ""
        );

        setProductTypeId(typeId);
        setBaseUnit(d.product_unit_id ? String(d.product_unit_id) : "");
        setSku(d.sku || "");
        setBarcode(d.barcode || "");
        setSlug(d.slug || ""); 
        setName(d.name || "");
        setShortDescription(d.short_description || "");
        setDescription(d.description || "");

        setMaterials(
          (d.materials || []).map((m: any) => ({
            id: m.id || crypto.randomUUID(),
            product_id: m.product_id || null,
            variant_id: m.variant_id || null,
            quantity: Number(m.quantity || 0),
            cost_per_unit: Number(m.cost_per_unit || 0),
            unit_name: m.unit_name || "",
            name: m.name,
          }))
        );

        const c = d.costing || {};

        setOverheadValue(Number(c.overhead_value || c.overhead_cost || 0));
        setOverheadType(c.overhead_type || "amount");

        setLaborValue(Number(c.labor_value || c.labor_cost || 0));
        setLaborType(c.labor_type || "amount");

        setProfitValue(Number(c.profit_value || c.profit_cost || 0));
        setProfitType(c.profit_type || "amount");

        setOldImages(
          d.images ||
            (d.image_url
              ? [{ id: "cover", image_url: d.image_url }]
              : [])
        );
      } catch (err: any) {
        setError(err?.message || "Gagal memuat data");
      } finally {
        setLoadingPage(false);
      }
    };

    load();
  }, [unitId, assembledId]);


  useEffect(() => {
    if (!pricingUnit && baseUnit) {
      setPricingUnit(baseUnit);
    }
  }, [baseUnit]);

  /* ================= AUTO GENERATE SLUG ================= */

  useEffect(() => {
    if (!name) return;

    const generated = name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    setSlug(generated);
  }, [name]);

  /* ================= OPTIONS ================= */
  const categories = useMemo(() => {
    const map = new Map();

    configs.forEach((c) => {
      if (c.product_category_id && c.product_category_name) {
        map.set(c.product_category_id, {
          value: c.product_category_id,
          label: c.product_category_name,
        });
      }
    });

    return Array.from(map.values());
  }, [configs]);

  const productTypes = useMemo(
    () =>
      configs
        .filter(
          (c) =>
            String(c.product_category_id) === String(categoryId)
        )
        .map((c) => ({
          value: c.product_type_id,
          label: c.product_type_name,
        })),
    [configs, categoryId]
  );

  const productOptions = useMemo(() => {
    const result: any[] = [];

    products.forEach((item) => {
      if (item.price_mode === "VARIANT" && item.variants?.length) {
        item.variants.forEach((v: any) => {
          const base =
            v.units?.find((u: any) => u.is_base) ||
            v.units?.[0];

          result.push({
            id: v.id,
            label: `${item.name} - ${v.name}`,
            product_id: item.id,
            variant_id: v.id,
            unit_name: base?.name || "",
            unit_price: Number(
              base?.selling_price || base?.price || 0
            ),
            units: v.units || [],
          });
        });
      } else {
        const base =
          item.units?.find((u: any) => u.is_base) ||
          item.units?.[0];

        result.push({
          id: item.id,
          label: item.name,
          product_id: item.id,
          variant_id: null,
          unit_name: base?.name || "",
          unit_price: Number(
            base?.selling_price ||
              base?.price ||
              item.price ||
              0
          ),
          units: item.units || [],
        });
      }
    });

    return result;
  }, [products]);

  /* ================= CALC ================= */

  const materialSubtotal =
    materials.reduce(
      (sum, r) =>
        sum +
        Number(
          r.quantity || 0
        ) *
          Number(
            r.cost_per_unit ||
              0
          ),
      0
    );

  const overheadCost = safe(
    calcCost(
      materialSubtotal,
      overheadValue,
      overheadType
    )
  );

  const laborCost = safe(
    calcCost(
      materialSubtotal,
      laborValue,
      laborType
    )
  );

  const profitCost = safe(
    calcCost(
      materialSubtotal,
      profitValue,
      profitType
    )
  );

  const totalPrice =
    materialSubtotal +
    overheadCost +
    laborCost +
    profitCost;

  /* ================= ACTION ================= */

  const addRow = () => {
    setMaterials((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        product_id: null,
        quantity: 1,
        cost_per_unit: 0,
        unit_name: "",
      },
    ]);
  };

  const removeRow = (idx: number) => {
    setMaterials((prev) =>
      prev.filter(
        (_, i) => i !== idx
      )
    );
  };

  const updateRow = (
    idx: number,
    data: Partial<MaterialRow>
  ) => {
    setMaterials((prev) =>
      prev.map((r, i) =>
        i === idx
          ? { ...r, ...data }
          : r
      )
    );
  };

  /* ================= SAVE ================= */
  const handleSubmit = async () => {
    try {
      setSaving(true);

      const totalCost =
        materialSubtotal +
        overheadCost +
        laborCost;

      const payload = {
        product_category_id: categoryId || null,
        product_type_id: productTypeId,
        name,
        slug: slug || null,
        sku: sku || null,
        barcode: barcode || null,
        product_unit_id: baseUnit,
        pricing_unit_id: pricingUnit || baseUnit,
        short_description:
          shortDescription || null,
        description:
          description || null,
        materials: materials.map((m) => ({
          product_id: m.product_id,
          variant_id: m.variant_id,
          quantity: Number(m.quantity),
          cost_per_unit: Number(
            m.cost_per_unit
          ),
          unit_name: m.unit_name,
        })),

        costing: {
          overhead_value: overheadValue,
          overhead_type: overheadType,
          labor_value: laborValue,
          labor_type: laborType,
          profit_value: profitValue,
          profit_type: profitType,
          total_cost: totalCost,
          margin_percent:
            totalCost > 0
              ? (
                  (profitCost /
                    totalCost) *
                  100
                ).toFixed(2)
              : 0,
          estimated_price: totalPrice,
        },
      };

      const res = await fetch(
        `${API}/api/assembled-products/${assembledId}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(
            payload
          ),
        }
      );

      if (!res.ok) {
        throw new Error(
          "Gagal update data"
        );
      }
      if (gallery.length) {
        for (const file of gallery) {
          const fd = new FormData();

          fd.append("file", file);

          await fetch(
            `${API}/api/upload/assembled-product-image?assembledProductId=${assembledId}`,
            {
              method: "POST",
              credentials:
                "include",
              body: fd,
            }
          );
        }
      }
      router.back();
    } catch (err: any) {
      alert(
        err?.message ||
          "Terjadi kesalahan"
      );
    } finally {
      setSaving(false);
    }
  };

  /* ================= STATES ================= */

  if (loadingPage) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <AlertTriangle className="w-10 h-10 text-red-500" />
        <div>{error}</div>
      </div>
    );
  }

  /* ================= RENDER ================= */

  return (
    <div className="w-full px-4 pb-32 space-y-8">

      <PageHeader
        title="Edit Produk Rakitan"
        subtitle="Perbarui template jasa & struktur produk"
        className="mt-3"
        icon={<Layers />}
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() =>
              router.back()
            }
          >
            Kembali
          </ActionButton>
        }
      />

      {/* IDENTITAS */}
      <Section title="Identitas Produk">
        <div className="grid grid-cols-10 gap-4">
          <div className="col-span-4">
            <AutoCompleteInput
              label="Kategori"
              mode="local"
              options={categories}
              value={categoryId}
              valueKey="value"
              labelKey="label"
              onChange={(v) =>
                setCategoryId(String(v))
              }
            />
          </div>

          <div className="col-span-4">
            <AutoCompleteInput
              label="Jenis"
              mode="local"
              options={productTypes}
              value={productTypeId}
              valueKey="value"
              labelKey="label"
              onChange={(v) =>
                setProductTypeId(String(v))
              }
            />
          </div>

          <div className="col-span-2">
            <AutoCompleteInput
              label="Satuan"
              mode="local"
              options={productUnits.map((u) => ({
                value: String(u.product_unit_id),
                label: `${u.name}${u.symbol ? ` (${u.symbol})` : ""}`,
              }))}
              value={baseUnit}
              valueKey="value"
              labelKey="label"
              onChange={(v) =>
                setBaseUnit(String(v))
              }
            />
          </div>
        </div>

        {/* IDENTITAS */}

        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-2">
            <TextInput
              label="SKU"
              value={sku}
              onChange={(v) => setSku(String(v))}
            />
          </div>

          <div className="col-span-2">
            <TextInput
              label="Barcode"
              value={barcode}
              onChange={(v) => setBarcode(String(v))}
            />
          </div>

          <div className="col-span-5">
            <TextInput
              label="Nama Produk"
              value={name}
              onChange={(v) => setName(String(v))}
            />
          </div>

          <div className="col-span-3">
            <TextInput
              label="Slug"
              value={slug}
              onChange={(v) => setSlug(String(v))}
            />
          </div>
        </div>
      </Section>

      {/* MATERIAL */}
      <Section title="Bahan & Perhitungan RAB">
        <div className="space-y-3">

          <div className="max-w-[280px]">
            <AutoCompleteInput
              label="Satuan Hitung Harga"
              mode="local"
              options={productUnits.map((u) => ({
                value: String(u.product_unit_id),
                label: `${u.name}${u.symbol ? ` (${u.symbol})` : ""}`,
              }))}
              value={pricingUnit}
              valueKey="value"
              labelKey="label"
              onChange={(val) => setPricingUnit(String(val))}
            />
          </div>

          {/* HEADER */}
          <div className="grid grid-cols-12 gap-3 text-sm font-semibold text-slate-600">
            <div className="col-span-4">Item Bahan</div>
            <div className="col-span-2">Koefisien</div>
            <div className="col-span-2">Satuan</div>
            <div className="col-span-2">Harga Satuan</div>
            <div className="col-span-1 text-right">Total</div>
            <div className="col-span-1"></div>
          </div>

          {/* ROW */}
          {materials.map((row, idx) => (
            <div
              key={row.id}
              className="grid grid-cols-12 gap-3 items-center"
            >
              <div className="col-span-4">
                <AutoCompleteInput
                  mode="local"
                  options={productOptions}
                  value={row.variant_id || row.product_id}
                  valueKey="id"
                  labelKey="label"
                  searchKeys={["label"]}
                  onChange={(val) => {
                    const s = productOptions.find((x) => x.id === val);
                    updateRow(idx, {
                      product_id: s?.product_id,
                      variant_id: s?.variant_id,
                      unit_name: s?.unit_name,
                      cost_per_unit: Number(s?.unit_price || 0),
                    });
                  }}
                />
              </div>

              <div className="col-span-2">
                <TextInput
                  className="text-right"
                  value={
                    coefInputs[row.id] ??
                    Number(row.quantity || 0).toLocaleString(
                      "id-ID",
                      {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2,
                      }
                    )
                  }
                  onChange={(v) => {
                    const val = String(v);
                    setCoefInputs((prev) => ({
                      ...prev,
                      [row.id]: val,
                    }));
                    const clean = val.replace(",", ".");
                    if (!/^\d*\.?\d*$/.test(clean)) return;
                    const parts = clean.split(".");
                    if (parts[1]?.length > 2) return;
                    updateRow(idx, {
                      quantity: Number(clean) || 0,
                    });
                  }}
                  onBlur={() =>
                    setCoefInputs((prev) => {
                      const copy = { ...prev };
                      delete copy[row.id];
                      return copy;
                    })
                  }
                />
              </div>

              <div className="col-span-2">
              <AutoCompleteInput
                mode="local"
                options={
                  productOptions
                    .find(
                      (p) =>
                        p.id ===
                        (row.variant_id || row.product_id)
                    )
                    ?.units?.map((u: any) => ({
                      value: u.name,
                      label: u.name,
                      price: u.selling_price || u.price,
                    })) || []
                }
                value={row.unit_name}
                valueKey="value"
                labelKey="label"
                onChange={(val) => {
                  const selectedProduct = productOptions.find(
                    (p) =>
                      p.id ===
                      (row.variant_id || row.product_id)
                  );

                  const selectedUnit =
                    selectedProduct?.units?.find(
                      (u: any) => u.name === val
                    );

                  updateRow(idx, {
                    unit_name: String(val),
                    cost_per_unit: Number(
                      selectedUnit?.selling_price ||
                      selectedUnit?.price ||
                      0
                    ),
                  });
                }}
              />
              </div>

              <div className="col-span-2">
                <TextInput
                  disabled
                  className="text-right font-semibold"
                  value={Number(
                    row.cost_per_unit
                  ).toLocaleString("id-ID")}
                />
              </div>

              <div className="col-span-2 flex items-center justify-between">
                <div className="ml-auto font-semibold tabular-nums">
                  {(
                    row.quantity *
                    row.cost_per_unit
                  ).toLocaleString("id-ID")}
                </div>

                <button
                  className="text-red-500 font-bold ml-2"
                  onClick={() => removeRow(idx)}
                >
                  ×
                </button>
              </div>
            </div>
          ))}

          {/* FOOTER */}
          <div className="grid grid-cols-12 gap-3 pt-3 border-t items-center">
            <div className="col-span-4">
              <ActionButton
                variant="outline"
                onClick={addRow}
              >
                + Tambah Material
              </ActionButton>
            </div>
            <div className="col-span-6 text-right font-semibold">
              Sub Total Material (Rp)
            </div>
            <div className="col-span-2">
              <TextInput
                disabled
                className="text-right font-semibold"
                value={materialSubtotal.toLocaleString("id-ID")}
              />
            </div>
          </div>
        </div>
      </Section>

      {/* BIAYA */}
      <Section title="Biaya Produksi & Harga">
        <div className="space-y-4">

          <CostLine
            label="Subtotal Material"
            value={materialSubtotal}
          />

          <CostRowV2
            label="Overhead"
            base={materialSubtotal}
            value={overheadValue}
            type={overheadType}
            onValueChange={setOverheadValue}
            onTypeChange={setOverheadType}
            costInputs={costInputs}
            setCostInputs={setCostInputs}
          />

          <CostRowV2
            label="Upah Kerja"
            base={materialSubtotal}
            value={laborValue}
            type={laborType}
            onValueChange={setLaborValue}
            onTypeChange={setLaborType}
            costInputs={costInputs}
            setCostInputs={setCostInputs}
          />

          <CostRowV2
            label="Keuntungan"
            base={materialSubtotal}
            value={profitValue}
            type={profitType}
            onValueChange={setProfitValue}
            onTypeChange={setProfitType}
            costInputs={costInputs}
            setCostInputs={setCostInputs}
          />

          <CostLine
            label="Harga Jual"
            value={totalPrice}
            big
          />
        </div>
      </Section>

      {/* MEDIA */}
      <Section title="Media Lama">
        <div className="grid grid-cols-5 gap-4">
          {oldImages.map(
            (
              img: any,
              i
            ) => (
              <div
                key={i}
                className="relative h-32 rounded-xl overflow-hidden border"
              >
                <SmartImage
                  src={`${API}${img.image_url}`}
                  alt="image"
                  className="w-full h-full object-cover"
                />
              </div>
            )
          )}
        </div>
      </Section>

      <Section title="Tambah Gambar Baru">
        <UploadGalleryField
          label="Upload"
          files={gallery}
          onChange={
            setGallery
          }
        />
      </Section>

      {/* DESKRIPSI */}
      <Section title="Deskripsi">
        <TextAreaInput
          label="Singkat"
          value={
            shortDescription
          }
          onChange={(v) => setShortDescription(String(v))}
        />

        <TextAreaInput
          label="Lengkap"
          rows={8}
          value={
            description
          }
          onChange={(v) => setDescription(String(v))}
        />
      </Section>

      <div className="flex justify-end">
        <ActionButton
          variant="primary"
          icon={Save}
          loading={saving}
          onClick={() =>
            setConfirmOpen(
              true
            )
          }
        >
          Update Produk Rakitan
        </ActionButton>
      </div>

      <BaseModal
        open={confirmOpen}
        onClose={() =>
          setConfirmOpen(
            false
          )
        }
        title="Konfirmasi Update"
      >
        <p className="text-sm">
          Simpan perubahan
          produk rakitan
          ini?
        </p>

        <div className="flex justify-end gap-2 mt-6">
          <ActionButton
            variant="outline"
            onClick={() =>
              setConfirmOpen(
                false
              )
            }
          >
            Batal
          </ActionButton>

          <ActionButton
            variant="primary"
            onClick={() => {
              setConfirmOpen(
                false
              );
              handleSubmit();
            }}
          >
            Ya, Update
          </ActionButton>
        </div>
      </BaseModal>
    </div>
  );
}

/* ======================================================================== */
function Section({ title, children }: any) {
  return (
    <div className="rounded-2xl border p-6 bg-white dark:bg-slate-900 space-y-5">
      {title && (
        <div className="text-lg font-semibold">
          {title}
        </div>
      )}
      {children}
    </div>
  );
}

function CostLine({ label, value, big }: any) {
  return (
    <div className="flex justify-between border-b pb-2">
      <div className={big ? "font-bold text-base" : ""}>
        {label}
      </div>

      <div
        className={
          big
            ? "font-bold text-emerald-600 text-lg"
            : "font-semibold"
        }
      >
        Rp {Number(value || 0).toLocaleString("id-ID")}
      </div>
    </div>
  );
}

function CostRowV2({
  label,
  base,
  value,
  type,
  onValueChange,
  onTypeChange,
  costInputs,
  setCostInputs,
}: any) {
  const total =
    type === "percent"
      ? (base * value) / 100
      : value;

  return (
    <div className="grid grid-cols-4 gap-4 items-center">
      <div className="font-medium">{label}</div>

      <TextInput
        className="text-right"
        value={
          costInputs?.[label] ??
          Number(value || 0).toLocaleString("id-ID")
        }
        onChange={(v: any) => {
          const val = String(v);

          setCostInputs((prev: any) => ({
            ...prev,
            [label]: val,
          }));

          const clean = val
            .replace(/\./g, "")
            .replace(",", ".");

          onValueChange(Number(clean) || 0);
        }}
        onBlur={() =>
          setCostInputs((prev: any) => {
            const copy = { ...prev };
            delete copy[label];
            return copy;
          })
        }
      />

      <AutoCompleteInput
        mode="local"
        options={[
          { value: "amount", label: "Rp" },
          { value: "percent", label: "%" },
        ]}
        value={type}
        valueKey="value"
        labelKey="label"
        onChange={(v: any) => onTypeChange(v)}
      />

      <TextInput
        disabled
        className="text-right font-semibold"
        value={Number(total || 0).toLocaleString("id-ID")}
      />
    </div>
  );
}
