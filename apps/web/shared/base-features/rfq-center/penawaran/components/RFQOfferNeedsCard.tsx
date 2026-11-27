import { ClipboardList, Package } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import StatusPill from "@/components/ui/common/StatusPill";
import type { RFQOfferRFQ } from "../types/rfq-offer.types";
import { resolveRFQAttachmentUrl, formatRFQOfferMoney } from "../utils/rfq-offer.utils";

export default function RFQOfferNeedsCard({ rfq }: { rfq: RFQOfferRFQ }) {
  const items = (rfq.items ?? []).filter((item) => item.item_type !== "jasa");
  const columns: DataTableColumn<(typeof items)[number]>[] = [
    { key: "number", label: "No.", width: 48, align: "center", render: (_item, index) => <span className="inline-grid h-7 w-7 place-items-center rounded-lg bg-[var(--brand-primary-soft)] text-xs font-extrabold text-[var(--brand-primary)]">{index + 1}</span> },
    { key: "photo", label: "Foto", width: 64, align: "center", render: (item) => {
      const image = rfq.attachments?.find((file: any) => file.file_kind === "image" && String(file.rfq_item_id) === String(item.id));
      const imageUrl = image?.file_url || item.product_image_url;
      return <span className="mx-auto grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--text-soft)] sm:h-11 sm:w-11">{imageUrl ? <img src={resolveRFQAttachmentUrl(imageUrl)} alt={image?.original_name || item.name} className="h-full w-full object-cover" /> : <Package size={17} />}</span>;
    } },
    { key: "item", label: "Item kebutuhan RFQ", render: (item) => <span className="min-w-0"><strong className="block truncate text-sm text-[var(--fg)]" title={item.name}>{item.name}</strong>{item.brand_name && <span className="mt-0.5 block truncate text-[11px] text-[var(--text-soft)]" title={item.brand_name}>Merek: {item.brand_name}</span>}</span> },
    { key: "quantity", label: "Jumlah", width: 90, align: "right", render: (item) => <span className="text-xs font-semibold tabular-nums text-[var(--fg)]">{Number(item.quantity).toLocaleString("id-ID", { maximumFractionDigits: 2 })}</span> },
    { key: "unit", label: "Satuan", width: 85, align: "center", render: (item) => <span className="truncate text-xs text-[var(--text-soft)]">{item.unit_name || "unit"}</span> },
    { key: "price", label: "Harga acuan", width: 145, align: "right", headerClassName: "!pr-4", cellClassName: "!pr-4", render: (item) => <span className="whitespace-nowrap text-xs font-bold tabular-nums text-[var(--fg)]">{item.estimated_price != null ? formatRFQOfferMoney(item.estimated_price) : "—"}</span> },
  ];

  return (
    <GlassCard className="!overflow-hidden !rounded-3xl !p-0">
      <div className="p-5 sm:p-6">
        <FormSection
          title="Acuan kebutuhan barang"
          subtitle="Daftar ini menjadi dasar pemilihan produk dan penyusunan harga penawaran Anda."
          icon={ClipboardList}
          iconVariant="primary"
          variant="bold"
          divider={false}
          className="!space-y-0"
        >
          {!items.length ? (
            <p className="rounded-2xl border border-dashed border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 text-sm text-[var(--text-soft)]">
              RFQ ini tidak memiliki kebutuhan barang.
            </p>
          ) : (
            <DataTable columns={columns} data={items} getRowKey={(item) => String(item.id)} minWidth={680} className="-mt-1" />
          )}
          {!!items.length && <div className="mt-3 flex items-center justify-between gap-3"><span className="text-xs text-[var(--text-soft)]">Gunakan jumlah dan satuan kebutuhan RFQ sebagai acuan penawaran.</span><StatusPill color="blue" label={`${items.length} kebutuhan`} size="xs" />
          </div>}
        </FormSection>
      </div>
    </GlassCard>
  );
}
