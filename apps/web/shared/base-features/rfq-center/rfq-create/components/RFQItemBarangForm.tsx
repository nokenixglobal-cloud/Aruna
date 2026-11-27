//====================================================================================
//apps\web\shared\base-features\rfq-center\rfq-create\components\RFQItemBarangForm.tsx
//====================================================================================

"use client";

import { useEffect, type Dispatch, type SetStateAction } from "react";
import { Hash, ImagePlus, Package, PlusCircle, Ruler, Tag, Trash2 } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import ActionButton from "@/components/ui/buttons/ActionButton";
import QuickAction from "@/components/ui/buttons/QuickAction";
import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import UploadField from "@/components/ui/forms/UploadField";
import type { RFQBarangItemDraft, RFQSelectOption } from "../types/rfq.types";
import type { ProductItem, ProductUnit } from "@/shared/unit-features/products/products-master/types/product.types";

interface Props {
  items: RFQBarangItemDraft[];
  setItems: Dispatch<SetStateAction<RFQBarangItemDraft[]>>;
  brandOptions: RFQSelectOption[];
  optionsError?: string;
  catalogEnabled?: boolean;
  catalogProducts?: ProductItem[];
  catalogLoading?: boolean;
  catalogError?: string;
}

type ProductWithBaseUnit = ProductItem & {
  brand_id?: string | null;
  brand_name?: string | null;
  brand?: { id?: string; name?: string | null; brand_name?: string | null } | null;
  brandId?: string | null;
  brandName?: string | null;
  sku?: string | null;
  base_unit?: { id?: string; name?: string; symbol?: string | null } | null;
};

function productUnits(product: ProductItem | undefined): ProductUnit[] {
  if (!product) return [];
  const units = Array.isArray(product.units) ? product.units : [];
  if (units.length) return units;
  const base = (product as ProductWithBaseUnit).base_unit;
  return base?.id ? [{ unit_id: base.id, name: base.name ?? "Satuan dasar", symbol: base.symbol, is_base: true }] : [];
}

function unitLabel(unit?: ProductUnit): string {
  if (!unit) return "";
  return String(unit.symbol ?? unit.name ?? unit.unit_id ?? "Satuan").trim();
}

function productBrand(product: ProductItem | undefined, brands: RFQSelectOption[]) {
  const typed = product as ProductWithBaseUnit | undefined;
  const id = String(typed?.brand_id ?? typed?.brandId ?? typed?.brand?.id ?? "");
  const name = String(
    typed?.brand_name
    ?? typed?.brandName
    ?? typed?.brand?.name
    ?? typed?.brand?.brand_name
    ?? brands.find((brand) => brand.value === id)?.name
    ?? "",
  );
  return { id, name };
}

export default function RFQItemBarangForm({
  items,
  setItems,
  brandOptions,
  optionsError = "",
  catalogEnabled = false,
  catalogProducts = [],
  catalogLoading = false,
  catalogError = "",
}: Props) {
  const productOptions: RFQSelectOption[] = catalogProducts.map((product) => ({
    value: product.id,
    name: product.name,
    label: (product as ProductWithBaseUnit).sku ? `${product.name} · ${(product as ProductWithBaseUnit).sku}` : product.name,
  }));

  useEffect(() => {
    if (!catalogEnabled || !catalogProducts.length) return;
    setItems((current) => current.map((item) => {
      if (!item.catalogProductId) return item;
      const product = catalogProducts.find((entry) => entry.id === item.catalogProductId);
      if (!product) return item;
      const brand = productBrand(product, brandOptions);
      const image = item.catalogImageUrl || product.image_url || "";
      if (item.brandId === brand.id && item.brandName === brand.name && item.catalogImageUrl === image) return item;
      return { ...item, brandId: brand.id, brandName: brand.name, catalogImageUrl: image };
    }));
  }, [catalogEnabled, catalogProducts, brandOptions, setItems]);

  const addItem = () => setItems((current) => [
    ...current,
    {
      id: Math.max(0, ...current.map((item) => item.id)) + 1,
      name: "",
      brandId: "",
      brandName: "",
      quantity: "",
      unitId: "",
      unitName: "",
      imageFile: null,
    },
  ]);

  const removeItem = (id: number) =>
    setItems((current) => current.filter((item) => item.id !== id));

  const updateItem = (id: number, patch: Partial<RFQBarangItemDraft>) =>
    setItems((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item));

  return (
    <GlassCard className="p-8">
      <FormSection
        title="Daftar Item Barang"
        subtitle="Tambahkan nama, merek, jumlah, satuan, dan foto contoh untuk setiap barang."
        icon={Package}
        iconVariant="primary"
        variant="bold"
      >
        <div className="mb-1 mt-5 hidden grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(90px,0.55fr)_minmax(120px,0.85fr)_minmax(150px,0.9fr)_2.5rem] gap-x-2 px-2 xl:grid">
          <p className="flex items-center gap-2 text-xs font-semibold text-[var(--input-label)]"><Package size={15} className="shrink-0 text-[var(--brand-primary)]" />{catalogEnabled ? "Pilih Produk" : "Nama Barang"}</p>
          <p className="flex items-center gap-2 text-xs font-semibold text-[var(--input-label)]"><Tag size={15} className="shrink-0 text-[var(--brand-primary)]" />{catalogEnabled ? "Merek (Otomatis)" : "Merek / Tipe (Opsional)"}</p>
          <p className="flex items-center gap-2 text-xs font-semibold text-[var(--input-label)]"><Hash size={15} className="shrink-0 text-[var(--brand-primary)]" />Jumlah</p>
          <p className="flex items-center gap-2 text-xs font-semibold text-[var(--input-label)]"><Ruler size={15} className="shrink-0 text-[var(--brand-primary)]" />Satuan</p>
          <p className="flex items-center gap-2 text-xs font-semibold text-[var(--input-label)]"><ImagePlus size={15} className="shrink-0 text-[var(--brand-primary)]" />Foto contoh (Opsional)</p>
          <span aria-hidden="true" />
        </div>

        {items.map((item, idx) => (
          <div key={item.id} className="mb-2 rounded-xl border border-slate-200/70 bg-white/70 p-2 backdrop-blur-sm dark:border-white/10 dark:bg-white/5">
            <div className="grid grid-cols-1 items-center gap-x-2 gap-y-2 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(90px,0.55fr)_minmax(120px,0.85fr)_minmax(150px,0.9fr)_2.5rem]">
              {catalogEnabled ? (
                <SearchableSelect
                  ariaLabel={`Produk katalog untuk barang #${idx + 1}`}
                  icon={<Package size={18} />}
                  placeholder={catalogLoading ? "Memuat produk..." : "Pilih produk katalog"}
                  searchPlaceholder="Cari nama produk..."
                  emptyMessage={catalogProducts.length ? "Produk tidak ditemukan." : "Belum ada produk aktif pada pemilik RFQ ini."}
                  options={productOptions}
                  value={item.catalogProductId ?? ""}
                  onChange={(productId) => {
                    const product = catalogProducts.find((entry) => entry.id === productId);
                    const units = productUnits(product);
                    const preferredUnit = units.find((unit) => unit.is_base) ?? units[0];
                    const brand = productBrand(product, brandOptions);
                    updateItem(item.id, {
                      name: product?.name ?? "",
                      catalogProductId: product?.id ?? "",
                      catalogImageUrl: product?.image_url ?? "",
                      brandId: brand.id,
                      brandName: brand.name,
                      unitId: preferredUnit?.unit_id ?? "",
                      unitName: preferredUnit ? unitLabel(preferredUnit) : "",
                      imageFile: null,
                    });
                  }}
                  disabled={catalogLoading || productOptions.length === 0}
                  required
                />
              ) : (
                <TextInput
                  aria-label={`Nama Barang #${idx + 1}`}
                  icon={<Package size={18} />}
                  placeholder={`Barang #${idx + 1} · Contoh: Kertas A4 80 gsm`}
                  value={item.name}
                  onChange={(value) => updateItem(item.id, { name: value })}
                  required
                />
              )}
              {catalogEnabled ? (
                <TextInput
                  aria-label={`Merek produk #${idx + 1}`}
                  icon={<Tag size={18} />}
                  placeholder="Otomatis dari produk"
                  value={item.catalogProductId
                    ? item.brandName || productBrand(catalogProducts.find((product) => product.id === item.catalogProductId), brandOptions).name || "Tanpa merek"
                    : ""}
                  readOnly
                  disabled={!item.catalogProductId}
                />
              ) : (
                <TextInput
                  aria-label={`Merek atau brand barang #${idx + 1} (opsional)`}
                  icon={<Tag size={18} />}
                  placeholder="Ketik merek / brand (opsional)"
                  value={item.brandName}
                  onChange={(brandName) => updateItem(item.id, { brandId: "", brandName })}
                />
              )}
              <TextInput
                aria-label={`Jumlah barang #${idx + 1}`}
                icon={<Hash size={18} />}
                placeholder="Contoh: 100"
                inputMode="decimal"
                value={item.quantity}
                onChange={(value) => updateItem(item.id, { quantity: value })}
                className="text-right"
                required
              />
              {catalogEnabled ? (
                <SearchableSelect
                  ariaLabel={`Satuan barang #${idx + 1}`}
                  icon={<Ruler size={18} />}
                  placeholder={!item.catalogProductId ? "Pilih produk dahulu" : "Pilih satuan produk"}
                  searchPlaceholder="Cari satuan..."
                  emptyMessage="Produk ini belum memiliki satuan konversi."
                  options={productUnits(catalogProducts.find((product) => product.id === item.catalogProductId)).map((unit) => ({
                    value: String(unit.unit_id ?? ""),
                    name: unitLabel(unit),
                    label: unitLabel(unit),
                  })).filter((option) => option.value)}
                  value={item.unitId}
                  onChange={(unitId) => updateItem(item.id, {
                    unitId,
                    unitName: unitLabel(productUnits(catalogProducts.find((product) => product.id === item.catalogProductId)).find((unit) => String(unit.unit_id) === unitId)),
                  })}
                  disabled={!item.catalogProductId || productUnits(catalogProducts.find((product) => product.id === item.catalogProductId)).length === 0}
                  required
                />
              ) : (
                <TextInput
                  aria-label={`Satuan barang #${idx + 1}`}
                  icon={<Ruler size={18} />}
                  placeholder="Ketik satuan, contoh: unit, pcs, kg"
                  value={item.unitName}
                  onChange={(unitName) => updateItem(item.id, { unitId: unitName.trim(), unitName })}
                  required
                />
              )}
              {catalogEnabled ? (
                <div className="flex min-h-[50px] items-center gap-1.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface)] px-2 py-1.5" aria-label={`Foto produk #${idx + 1}`}>
                  {item.catalogImageUrl ? (
                    <img src={item.catalogImageUrl} alt={item.name || `Foto produk #${idx + 1}`} className="h-10 w-10 shrink-0 rounded-lg border border-[var(--border-soft)] object-cover" />
                  ) : (
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[var(--surface-soft)] text-[var(--text-soft)]"><ImagePlus size={17} /></span>
                  )}
                  <span className="min-w-0 text-[10px] font-medium leading-4 text-[var(--text-soft)]">Foto katalog</span>
                </div>
              ) : (
                <UploadField
                  label={`Foto contoh #${idx + 1}`}
                  file={item.imageFile}
                  multiple={false}
                  compact
                  accept="image/jpeg,image/png,image/webp"
                  maxSizeMB={10}
                  onChange={(files: File[]) => updateItem(item.id, { imageFile: files[0] ?? null })}
                />
              )}
              {items.length > 1 ? (
                <div className="flex justify-end xl:justify-center">
                  <QuickAction type="button" variant="danger" size="sm" icon={Trash2} iconOnly label={`Hapus barang #${idx + 1}`} onClick={() => removeItem(item.id)} className="!rounded-xl" />
                </div>
              ) : <span aria-hidden="true" />}
            </div>
          </div>
        ))}

        {(catalogError || optionsError) && <p role="status" className="mb-3 text-xs text-red-500">{catalogError || optionsError}</p>}

        <div className="mt-4 flex justify-end">
          <ActionButton type="button" variant="outline" size="sm" icon={<PlusCircle size={17} />} onClick={addItem} className="!rounded-xl">
            Tambah Item Barang
          </ActionButton>
        </div>
      </FormSection>
    </GlassCard>
  );
}

