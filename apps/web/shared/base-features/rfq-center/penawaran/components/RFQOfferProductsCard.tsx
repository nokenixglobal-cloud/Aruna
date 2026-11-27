"use client";

import { useMemo } from "react";
import { Building2, MapPin, Package, Plus } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";
import type { CompanyUnit } from "@/app/dashboard/(company)/company-profile/unit-usaha/types/companyUnit.types";
import type { ProductItem, ProductUnit } from "@/shared/unit-features/products/products-master/types/product.types";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { RFQOfferRFQ } from "../types/rfq-offer.types";
import { formatRFQOfferMoney, parseRFQOfferQuantity, resolveRFQAttachmentUrl } from "../utils/rfq-offer.utils";

type ProductWithMeta = ProductItem & {
  sku?: string | null;
  brand_name?: string | null;
  brand_id?: string | null;
  base_unit?: { id?: string; name?: string; symbol?: string | null } | null;
};

type Props = {
  mode: RFQMode;
  rfq: RFQOfferRFQ;
  companyUnits: CompanyUnit[];
  selectedCompanyUnitUuid: string;
  onCompanyUnitChange: (id: string) => void;
  products: ProductItem[];
  productsLoading: boolean;
  productsError: string;
  catalogProductIds: Record<string, string>;
  catalogProductUnitIds: Record<string, string>;
  itemPrices: Record<string, string>;
  itemQuantities: Record<string, string>;
  activeGoodsItemIds: string[];
  onProductChange: (rfqItemId: string, productId: string) => void;
  onProductUnitChange: (rfqItemId: string, unitId: string) => void;
  onPriceChange: (rfqItemId: string, value: string) => void;
  onQuantityChange: (rfqItemId: string, value: string) => void;
  onAddNextItem: () => void;
  onRemoveItem: (rfqItemId: string) => void;
};

function productUnits(product?: ProductItem): ProductUnit[] {
  if (!product) return [];
  const units = Array.isArray(product.units) ? product.units.filter((unit) => unit.unit_id) : [];
  if (units.length) return units;
  const base = (product as ProductWithMeta).base_unit;
  return base?.id ? [{ unit_id: base.id, name: base.name, symbol: base.symbol, price: product.price, is_base: true }] : [];
}

function unitName(unit?: ProductUnit) {
  return String(unit?.symbol || unit?.name || "Satuan");
}

export default function RFQOfferProductsCard({
  mode, rfq, companyUnits, selectedCompanyUnitUuid, onCompanyUnitChange,
  products, productsLoading, productsError, catalogProductIds, catalogProductUnitIds,
  itemPrices, itemQuantities, activeGoodsItemIds, onProductChange, onProductUnitChange, onPriceChange, onQuantityChange, onAddNextItem, onRemoveItem,
}: Props) {
  const goods = (rfq.items ?? []).filter((item) => item.item_type !== "jasa");
  const selectedCompanyUnit = companyUnits.find((unit) => unit.unit_uuid === selectedCompanyUnitUuid);
  const companyUnitAddress = [
    selectedCompanyUnit?.unit_address,
    [selectedCompanyUnit?.kabupaten_name, selectedCompanyUnit?.provinsi_name].filter(Boolean).join(", "),
    selectedCompanyUnit?.shipping_postal_code ? `Kode Pos ${selectedCompanyUnit.shipping_postal_code}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const rows = goods.filter((item) => activeGoodsItemIds.includes(String(item.id)));
  const canAddNext = rows.length < goods.length;
  const productOptions = useMemo(() => products.map((product) => ({
    value: product.id,
    label: (product as ProductWithMeta).sku ? `${product.name} · ${(product as ProductWithMeta).sku}` : product.name,
  })), [products]);
  const unitOptions = (product?: ProductItem) => productUnits(product).map((unit) => ({
    value: String(unit.unit_id),
    label: unitName(unit),
  }));
  const columns: DataTableColumn<(typeof rows)[number]>[] = [
    { key: "number", label: "No.", width: 50, align: "center", render: (_item, index) => <span className="inline-grid h-7 w-7 place-items-center rounded-lg bg-[var(--brand-primary-soft)] text-[10px] font-extrabold text-[var(--brand-primary)]">{index + 1}</span> },
    { key: "product", label: "Item produk", width: 340, render: (item) => {
      const id = String(item.id);
      const product = catalogProductIds[id] ? products.find((entry) => entry.id === catalogProductIds[id]) : undefined;
      return <SearchableSelect
        ariaLabel={`Produk katalog untuk kebutuhan ${item.name}`}
        placeholder={productsLoading ? "Memuat produk..." : selectedCompanyUnitUuid || mode === "TENANT" ? "Pilih produk katalog" : "Pilih Company Unit dahulu"}
        searchPlaceholder="Cari nama atau SKU produk..."
        emptyMessage={products.length ? "Produk tidak ditemukan." : productsError || "Belum ada produk aktif di katalog unit usaha ini."}
        options={productOptions}
        value={product?.id ?? ""}
        onChange={(productId) => onProductChange(id, productId)}
        disabled={productsLoading || (mode === "COMPANY" && !selectedCompanyUnitUuid)}
        required
        containerClassName="!mb-0 min-w-0"
      />;
    } },
    { key: "brand", label: "Merek", width: 155, render: (item) => {
      const product = catalogProductIds[String(item.id)] ? products.find((entry) => entry.id === catalogProductIds[String(item.id)]) : undefined;
      return <TextInput aria-label={`Merek produk ${item.name}`} value={product ? (product as ProductWithMeta).brand_name || "Tanpa merek" : ""} placeholder={product ? "Tanpa merek" : "Pilih produk"} readOnly disabled={!product} size="sm" className="!h-10 !rounded-xl" />;
    } },
    { key: "quantity", label: "Jumlah", width: 125, align: "right", render: (item) => {
      const id = String(item.id);
      const quantity = parseRFQOfferQuantity(itemQuantities[id] ?? item.quantity);
      return <TextInput aria-label={`Jumlah penawaran ${item.name}`} value={itemQuantities[id] ?? String(quantity)} onChange={(value) => onQuantityChange(id, value)} format="decimal2" inputMode="decimal" placeholder="0.00" size="sm" className="!h-10 !rounded-xl !text-right tabular-nums" />;
    } },
    { key: "unit", label: "Satuan", width: 150, render: (item) => {
      const id = String(item.id);
      const product = catalogProductIds[id] ? products.find((entry) => entry.id === catalogProductIds[id]) : undefined;
      const units = productUnits(product);
      const requestedUnitName = String(item.unit_name ?? "").trim().toLocaleLowerCase();
      const matchingRequestUnit = units.find((unit) => [unit.symbol, unit.name].some((name) => String(name ?? "").trim().toLocaleLowerCase() === requestedUnitName));
      const selectedUnitId = product ? catalogProductUnitIds[id] || String(matchingRequestUnit?.unit_id ?? units.find((unit) => unit.is_base)?.unit_id ?? units[0]?.unit_id ?? "") : "";
      return <SearchableSelect
        ariaLabel={`Satuan penawaran ${item.name}`}
        placeholder={product ? "Pilih satuan" : "Pilih produk dahulu"}
        searchPlaceholder="Cari satuan..."
        emptyMessage="Produk belum memiliki satuan katalog."
        options={unitOptions(product)}
        value={selectedUnitId}
        onChange={(unitId) => onProductUnitChange(id, unitId)}
        disabled={!product || units.length === 0}
        containerClassName="!mb-0 min-w-0"
      />;
    } },
    { key: "unitPrice", label: "Harga satuan (Rp)", width: 140, align: "right", render: (item) => {
      const id = String(item.id);
      const product = catalogProductIds[id] ? products.find((entry) => entry.id === catalogProductIds[id]) : undefined;
      return <TextInput aria-label={`Harga satuan penawaran ${item.name}`} value={itemPrices[id] ?? ""} onChange={(value) => onPriceChange(id, value)} format="thousand" inputMode="numeric" placeholder="0" size="sm" disabled={!product} className="!h-10 !rounded-xl !text-right !font-semibold tabular-nums" />;
    } },
    { key: "lineTotal", label: "Total harga (Rp)", width: 125, align: "right", render: (item) => {
      const id = String(item.id);
      const product = catalogProductIds[id] ? products.find((entry) => entry.id === catalogProductIds[id]) : undefined;
      const quantity = parseRFQOfferQuantity(itemQuantities[id] ?? item.quantity);
      const price = product ? Number(String(itemPrices[id] ?? "").replace(/\D/g, "")) || 0 : 0;
      return <strong className="whitespace-nowrap text-xs font-extrabold tabular-nums text-[var(--fg)]">{product ? new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(quantity * price) : "—"}</strong>;
    } },
    { key: "photo", label: "Foto", width: 70, align: "center", render: (item) => {
      const product = catalogProductIds[String(item.id)] ? products.find((entry) => entry.id === catalogProductIds[String(item.id)]) : undefined;
      const imageUrl = product ? (product as ProductWithMeta).image_url : undefined;
      return imageUrl ? <a href={resolveRFQAttachmentUrl(imageUrl)} target="_blank" rel="noreferrer" className="mx-auto block h-10 w-10 overflow-hidden rounded-lg border border-[var(--border-soft)] bg-[var(--surface-soft)]" aria-label={`Lihat foto produk ${product?.name || item.name}`}><img src={resolveRFQAttachmentUrl(imageUrl)} alt={product?.name || item.name} className="h-full w-full object-cover" /></a> : <span className="mx-auto grid h-10 w-10 place-items-center rounded-lg border border-dashed border-[var(--border-soft)] bg-[var(--surface-soft)] text-xs text-[var(--text-soft)]">—</span>;
    } },
    { key: "actions", label: "", width: 50, align: "right", headerClassName: "px-1", cellClassName: "!pl-1 !pr-2", render: (item) => <IconAction variant="delete" size="sm" title={`Hapus item ${item.name} dari form penawaran`} onClick={() => onRemoveItem(String(item.id))} className="!text-[var(--danger)] hover:!bg-[var(--danger)]/10 hover:!text-[var(--danger)]" /> },
  ];

  return (
    <div className="space-y-4">
    {mode === "COMPANY" && <GlassCard className="!overflow-hidden !rounded-3xl !p-0">
      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Building2 size={18} /></span>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold tracking-tight text-[var(--fg)]">Unit usaha yang mengajukan</h2>
            <p className="text-sm leading-6 text-[var(--text-soft)]">Pilih unit yang memiliki katalog produk untuk menyusun penawaran ini.</p>
          </div>
        </div>
          <div className="mt-4 grid gap-2.5 md:grid-cols-2 md:items-center">
            <SearchableSelect ariaLabel="Pilih Company Unit untuk mengajukan penawaran" icon={<Building2 size={17} />} placeholder="Pilih Company Unit" searchPlaceholder="Cari nama unit usaha..." emptyMessage={companyUnits.length ? "Unit usaha tidak ditemukan." : "Belum ada Company Unit aktif."} options={companyUnits.map((unit) => ({ value: unit.unit_uuid, label: unit.unit_name || "Unit Usaha" }))} value={selectedCompanyUnitUuid} onChange={onCompanyUnitChange} required containerClassName="!mb-0" />
            <div className="flex h-[50px] min-w-0 items-center gap-2.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 px-3.5" title={companyUnitAddress || undefined}>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><MapPin size={15} /></span>
              <span className="min-w-0"><span className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-soft)]">Alamat unit usaha</span><span className="block truncate text-[11px] font-semibold text-[var(--fg)]">{selectedCompanyUnit ? companyUnitAddress || "Alamat unit belum diisi" : "Pilih unit untuk melihat alamat"}</span></span>
            </div>
          </div>
          <p className="mt-3 text-[11px] leading-5 text-[var(--text-soft)]">Unit ini menjadi identitas pelaksana; pihak penawar tetap tercatat sebagai Company induk.</p>
      </div>
    </GlassCard>}
    <GlassCard className="!overflow-hidden !rounded-3xl !p-0">
      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Package size={18} /></span>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold tracking-tight text-[var(--fg)]">Daftar produk penawaran</h2>
            <p className="text-sm leading-6 text-[var(--text-soft)] sm:whitespace-nowrap">Pasangkan setiap kebutuhan barang RFQ dengan produk katalog yang akan Anda tawarkan.</p>
          </div>
        </div>
          {mode === "TENANT" && <div className="mt-3 flex items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Building2 size={17} /></span><span><strong className="block text-xs text-[var(--fg)]">Katalog Tenant</strong><span className="text-[11px] text-[var(--text-soft)]">Produk, harga, merek, satuan, dan foto berasal dari katalog Tenant Anda.</span></span></div>}

          {!goods.length ? <p className="mt-2 rounded-2xl border border-dashed border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 text-sm text-[var(--text-soft)]">RFQ ini tidak memiliki kebutuhan barang yang perlu dipasangkan dengan produk katalog.</p> : <>
            <DataTable columns={columns} data={rows} getRowKey={(item) => String(item.id)} minWidth={1320} className="mt-4" tableClassName="min-w-[1320px]" />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] text-[var(--text-soft)]">{rows.length} dari {goods.length} kebutuhan barang ditambahkan. Selesaikan seluruh kebutuhan sebelum mengirim penawaran.</p>
              {canAddNext && <ActionButton type="button" variant="outline" size="sm" icon={<Plus size={16} />} onClick={onAddNextItem} disabled={productsLoading || (mode === "COMPANY" && !selectedCompanyUnitUuid)} className="!rounded-xl">Item Produk Berikutnya</ActionButton>}
            </div>
            {productsError && <p role="alert" className="mt-3 rounded-xl border border-red-500/20 bg-red-500/5 px-3 py-2 text-xs text-red-600">{productsError}</p>}
          </>}
      </div>
    </GlassCard>
    </div>
  );
}
