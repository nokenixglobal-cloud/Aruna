//================================================================================================
//apps\web\shared\base-features\rfq-center\execution-shared\components\RFQExecutionAddendaCard.tsx
//================================================================================================

"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Download, FilePlus2, Image as ImageIcon, LockKeyhole, Plus, Trash2 } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import IconAction from "@/components/ui/buttons/IconAction";
import StatusPill from "@/components/ui/common/StatusPill";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import UploadField from "@/components/ui/forms/UploadField";
import type { RFQExecutionAddendum, RFQExecutionScopeItem } from "../types/rfq-execution.types";
import { fileHref } from "../../rfq-marketplace/utils/rfq-marketplace.utils";

type DraftItem = { key: string; kind: "AGREED" | "NEW"; source_item_id?: string; item_name: string; brand_name?: string | null; image_url?: string | null; imageFile?: File | null; description: string; quantity: string; original_quantity: number; unit_name: string; original_unit_name: string; unit_price: string; original_unit_price: number };
export type ChangeLine = { source_item_id?: string; client_key?: string; action: "ADD" | "DEDUCT"; item_name: string; description: string; quantity: number; unit_name: string; unit_price: number };
export type RFQExecutionAddendumPayload = { title: string; reason: string; item_image_indexes: number[]; items: Omit<ChangeLine, "client_key">[] };
const money = (value: unknown) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value ?? 0));
const dateLabel = (value?: string | null) => value ? new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(value)) : "-";
const statusLabel: Record<string, string> = { PENDING: "Menunggu persetujuan", ACCEPTED: "Disetujui · addendum aktif", REJECTED: "Ditolak" };
const parseFormattedNumber = (value: string) => Number(String(value ?? "").replace(/,/g, "")) || 0;
const newItem = (): DraftItem => ({ key: `${Date.now()}-${Math.random()}`, kind: "NEW", item_name: "", description: "", imageFile: null, quantity: "1", original_quantity: 0, unit_name: "", original_unit_name: "", unit_price: "", original_unit_price: 0 });

export default function RFQExecutionAddendaCard({
  addenda, scopeItems, currentTotal, ppnRate, isOwner, isSupplier, canCreate, saving,
  onCreate, onRespond, onDownload,
}: {
  addenda: RFQExecutionAddendum[];
  scopeItems: RFQExecutionScopeItem[];
  currentTotal: number | string;
  ppnRate: number | string;
  isOwner: boolean;
  isSupplier: boolean;
  canCreate: boolean;
  saving: boolean;
  onCreate: (payload: RFQExecutionAddendumPayload, imageFiles: File[]) => Promise<boolean>;
  onRespond: (id: string, status: "ACCEPTED" | "REJECTED", review_note?: string) => Promise<boolean>;
  onDownload: (id: string) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [reason, setReason] = useState("");
  const [items, setItems] = useState<DraftItem[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  useEffect(() => {
    setItems(scopeItems.map((item) => ({ key: `agreed-${item.id}`, kind: "AGREED", source_item_id: item.id,
      item_name: item.item_name, brand_name: item.brand_name, image_url: item.image_url, description: item.description ?? "", quantity: String(item.quantity),
      original_quantity: Number(item.quantity), unit_name: item.unit_name, original_unit_name: item.unit_name,
      unit_price: String(item.unit_price), original_unit_price: Number(item.unit_price) })));
  }, [scopeItems]);
  const rate = Number(ppnRate) || 0;
  const changeLines = useMemo<ChangeLine[]>(() => items.flatMap((item): ChangeLine[] => {
    const quantity = parseFormattedNumber(item.quantity);
    const unitName = item.unit_name.trim();
    if (item.kind === "NEW") {
      return item.item_name.trim() && unitName && quantity > 0
        ? [{ client_key: item.key, action: "ADD", item_name: item.item_name.trim(), description: item.description.trim(), quantity, unit_name: unitName, unit_price: parseFormattedNumber(item.unit_price) }]
        : [];
    }
    const oldQuantity = item.original_quantity;
    const oldUnit = item.original_unit_name.trim();
    const price = item.original_unit_price;
    if (!unitName || quantity < 0) return [];
    if (unitName === oldUnit) {
      const difference = Number((quantity - oldQuantity).toFixed(2));
      if (!difference) return [];
      return [{ source_item_id: item.source_item_id, action: difference > 0 ? "ADD" as const : "DEDUCT" as const, item_name: item.item_name, description: item.description, quantity: Math.abs(difference), unit_name: oldUnit, unit_price: price }];
    }
    return [
      ...(oldQuantity > 0 ? [{ source_item_id: item.source_item_id, action: "DEDUCT" as const, item_name: item.item_name, description: item.description, quantity: oldQuantity, unit_name: oldUnit, unit_price: price }] : []),
      ...(quantity > 0 ? [{ source_item_id: item.source_item_id, action: "ADD" as const, item_name: item.item_name, description: `Perubahan satuan dari ${oldUnit} menjadi ${unitName}. ${item.description}`.trim(), quantity, unit_name: unitName, unit_price: price }] : []),
    ];
  }), [items]);
  const subtotalDelta = useMemo(() => changeLines.reduce((sum, item) => sum + (item.action === "DEDUCT" ? -1 : 1) * item.quantity * item.unit_price, 0), [changeLines]);
  const taxDelta = subtotalDelta * rate / 100;
  const totalDelta = subtotalDelta + taxDelta;
  const proposedTotal = Number(currentTotal || 0) + totalDelta;
  const currentSubtotal = scopeItems.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unit_price || 0), 0);
  const proposedSubtotal = currentSubtotal + subtotalDelta;
  const proposedTax = Number(currentTotal || 0) - currentSubtotal + taxDelta;
  const pendingAddendum = addenda.some((item) => item.status === "PENDING");

  const updateItem = (key: string, patch: Partial<DraftItem>) => setItems((current) => current.map((item) => item.key === key ? { ...item, ...patch } : item));
  const addItem = () => setItems((current) => [...current, newItem()]);
  const removeItem = (key: string) => setItems((current) => current.filter((item) => item.key !== key));
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload: RFQExecutionAddendumPayload = {
      title: title.trim(), reason: reason.trim(),
      item_image_indexes: [],
      items: [],
    };
    const imageFiles: File[] = [];
    payload.items = changeLines.map(({ client_key, ...line }, index) => {
      const file = client_key ? items.find((item) => item.key === client_key)?.imageFile : null;
      if (file) {
        payload.item_image_indexes.push(index);
        imageFiles.push(file);
      }
      return line;
    });
    if (await onCreate(payload, imageFiles)) {
      setTitle(""); setReason(""); setFormOpen(false);
      setItems(scopeItems.map((item) => ({ key: `agreed-${item.id}`, kind: "AGREED", source_item_id: item.id,
        item_name: item.item_name, brand_name: item.brand_name, image_url: item.image_url, description: item.description ?? "", quantity: String(item.quantity),
        original_quantity: Number(item.quantity), unit_name: item.unit_name, original_unit_name: item.unit_name,
        unit_price: String(item.unit_price), original_unit_price: Number(item.unit_price) })));
    }
  };

  return <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
    <div className="mb-4 flex items-center gap-3">
      <IconAction variant={formOpen ? "chevron-down" : "chevron-right"} style="ghost" size="sm" title={formOpen ? "Tutup addendum volume" : "Buka addendum volume"} className="!text-[var(--brand-primary)]" onClick={() => setFormOpen((open) => !open)}/>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><FilePlus2 size={18}/></span>
      <div className="min-w-0 flex-1"><h3 className="font-bold">Addendum volume / item</h3><p className="text-xs text-[var(--text-soft)]">Ajukan perubahan jumlah atau item. Nilai SPK berubah setelah pihak lainnya menyetujui.</p></div>
    </div>

    {formOpen && <>
    {canCreate && !pendingAddendum && <form onSubmit={(event) => void submit(event)} className="space-y-3">
      <section className="space-y-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/35 p-4">
        <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]"><FilePlus2 size={15}/></span><div><h4 className="text-sm font-bold">Informasi addendum</h4><p className="text-[10px] text-[var(--text-soft)]">Jelaskan dasar perubahan sebelum merinci penyesuaian item.</p></div></div>
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_240px]">
          <div className="space-y-3"><TextInput label="Judul perubahan" value={title} onChange={setTitle} required placeholder="Contoh: Penambahan pekerjaan instalasi" iconLeft={<FilePlus2 size={15}/>} size="md"/><TextAreaInput label="Alasan dan ruang lingkup perubahan" value={reason} onChange={setReason} required rows={3} placeholder="Jelaskan dasar perubahan, pekerjaan yang ditambah atau dikurangi, serta acuan kesepakatannya."/></div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1"><div className="rounded-xl border border-[var(--border-soft)] bg-[var(--card)] p-3"><p className="text-[10px] text-[var(--text-soft)]">Nilai SPK saat ini</p><p className="mt-1 text-sm font-extrabold tabular-nums">{money(currentTotal)}</p></div><div className="rounded-xl border border-[var(--border-soft)] bg-[var(--card)] p-3"><p className="text-[10px] text-[var(--text-soft)]">PPN yang digunakan</p><p className="mt-1 text-sm font-extrabold tabular-nums">{rate}%</p><p className="mt-1 text-[10px] text-[var(--text-soft)]">Diterapkan pada selisih nilai addendum.</p></div></div>
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/35 p-4">
        <div><p className="text-sm font-bold">Daftar item SPK yang disepakati</p><p className="text-[11px] text-[var(--text-soft)]">Ubah volume atau satuan. Harga satuan item yang disepakati terkunci.</p></div>
        <div className="overflow-x-auto pb-1">
        <div className="min-w-[1000px] space-y-2">
          <div className="grid grid-cols-[30px_78px_minmax(180px,1fr)_105px_105px_135px_145px_34px] items-end gap-2 px-3 text-[10px] font-semibold text-[var(--text-soft)]"><span>No.</span><span>Foto</span><span>Nama item</span><span className="text-right">Jumlah</span><span>Satuan</span><span className="text-right">Harga satuan</span><span className="text-right">Total harga</span><span/></div>
          {items.map((item, index) => {
            const quantity = parseFormattedNumber(item.quantity);
            const unitPrice = item.kind === "AGREED" ? item.original_unit_price : parseFormattedNumber(item.unit_price);
            return <div key={item.key} className="grid grid-cols-[30px_78px_minmax(180px,1fr)_105px_105px_135px_145px_34px] items-center gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] p-3">
              <div className="flex items-center justify-center"><span className="grid h-7 w-7 place-items-center rounded-lg bg-[var(--brand-primary)]/8 text-[11px] font-extrabold text-[var(--brand-primary)]">{index + 1}</span></div>
              <div className="min-w-0">
                {item.kind === "NEW" ? <UploadField label="Unggah" file={item.imageFile ?? null} multiple={false} compact accept="image/jpeg,image/png,image/webp" maxSizeMB={5} onChange={(files: File[]) => updateItem(item.key, { imageFile: files[0] ?? null })}/> : item.image_url ? <a href={fileHref(item.image_url)} target="_blank" rel="noreferrer" title="Lihat foto acuan" className="block h-10 w-[70px] overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]"><img src={fileHref(item.image_url)} alt={item.item_name} className="h-full w-full object-cover"/></a> : <span className="grid h-10 w-[70px] place-items-center rounded-xl border border-dashed border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--text-soft)]"><ImageIcon size={16}/></span>}
              </div>
              {item.kind === "AGREED" ? <div className="min-w-0 self-center"><p className="truncate text-xs font-bold text-[var(--fg)]">{item.item_name}{item.brand_name ? ` · ${item.brand_name}` : ""}</p><p className="mt-1 text-[10px] text-[var(--text-soft)]">Disepakati: {item.original_quantity.toLocaleString("id-ID")} {item.original_unit_name}</p></div> : <TextInput label="" value={item.item_name} onChange={(value) => updateItem(item.key, { item_name: value })} required placeholder="Nama item atau pekerjaan" size="md"/>}
              <TextInput label="" value={item.quantity} onChange={(value) => updateItem(item.key, { quantity: value })} required={item.kind === "NEW"} inputMode="decimal" format="decimal2" placeholder="0,00" size="md" className="text-right tabular-nums"/>
              <TextInput label="" value={item.unit_name} onChange={(value) => updateItem(item.key, { unit_name: value })} required placeholder="Satuan" size="md"/>
              {item.kind === "AGREED" ? <div className="flex h-10 items-center justify-end gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 px-3 text-xs font-bold tabular-nums"><span>{money(item.original_unit_price)}</span><LockKeyhole size={13} className="shrink-0 text-[var(--text-soft)]"/></div> : <TextInput label="" value={item.unit_price} onChange={(value) => updateItem(item.key, { unit_price: value })} required format="thousand" placeholder="Rp 0" size="md" className="text-right tabular-nums"/>}
              <div className="flex h-10 items-center justify-end rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 px-3 text-xs font-extrabold tabular-nums text-[var(--brand-primary)]">{money(quantity * unitPrice)}</div>
              {item.kind === "NEW" ? <QuickAction label="Hapus item baru" icon={Trash2} variant="danger" size="sm" iconOnly onClick={() => removeItem(item.key)}/> : <span/>}
              {item.kind === "AGREED" && item.unit_name.trim() !== item.original_unit_name.trim() && <p className="col-span-8 text-[10px] leading-4 text-amber-700">Perubahan satuan dicatat sebagai pengurangan item lama dan penambahan item dengan satuan baru; harga satuannya tetap {money(item.original_unit_price)}.</p>}
            </div>;
          })}
          {!items.length && <p className="rounded-xl border border-dashed border-[var(--border-soft)] p-4 text-center text-xs text-[var(--text-soft)]">Belum ada item SPK. Tambahkan item baru untuk mengajukan perubahan.</p>}
        </div>
        </div>
        <div className="flex justify-end"><QuickAction label="Tambah item baru" icon={Plus} variant="secondary" size="sm" onClick={addItem}/></div>
      </section>

      <div className="grid gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] p-4 sm:grid-cols-[1fr_250px]">
        <div className="space-y-2 text-xs">
          <div className="flex justify-between gap-3 text-[var(--text-soft)]"><span>Jumlah harga setelah perubahan</span><span className="font-semibold tabular-nums text-[var(--fg)]">{money(proposedSubtotal)}</span></div>
          <div className="flex justify-between gap-3 text-[var(--text-soft)]"><span>PPN ({rate}%)</span><span className="font-semibold tabular-nums text-[var(--fg)]">{money(proposedTax)}</span></div>
          <div className="flex justify-between gap-3 border-t border-[var(--border-soft)] pt-2 font-extrabold text-[var(--fg)]"><span>Grand Total SPK</span><span className="tabular-nums text-[var(--brand-primary)]">{money(proposedTotal)}</span></div>
        </div>
        <div className="rounded-xl bg-[var(--brand-primary)]/5 p-3"><p className="text-[10px] font-semibold text-[var(--text-soft)]">Dampak nilai addendum</p><p className={`mt-1 text-lg font-extrabold tabular-nums ${totalDelta < 0 ? "text-rose-600" : "text-[var(--brand-primary)]"}`}>{totalDelta > 0 ? "+ " : totalDelta < 0 ? "− " : ""}{money(Math.abs(totalDelta))}</p><p className="mt-1 text-[10px] leading-4 text-[var(--text-soft)]">Grand total baru berlaku setelah pihak lainnya menyetujui addendum.</p></div>
      </div>
      <QuickAction type="submit" label="Kirim addendum volume" icon={FilePlus2} variant="primary" size="md" loading={saving} disabled={pendingAddendum || proposedTotal < 0 || totalDelta === 0 || changeLines.length === 0} fullWidth/>
    </form>}

    {pendingAddendum && <p className="mb-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-800">Ada addendum volume yang menunggu persetujuan. Pengajuan baru dapat dibuat setelah addendum tersebut ditanggapi.</p>}

    <div className="mt-4 space-y-3">
      {addenda.length ? addenda.map((item) => <div key={item.id} className="rounded-2xl border border-[var(--border-soft)] p-4">
        <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wide text-[var(--brand-primary)]">{item.addendum_number}</p><h4 className="mt-1 text-sm font-bold">{item.title}</h4><p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{item.reason}</p></div><StatusPill size="sm" label={statusLabel[item.status] ?? item.status} color={item.status === "ACCEPTED" ? "green" : item.status === "REJECTED" ? "red" : "amber"}/></div>
        <div className="mt-3 space-y-2">{item.items.map((line, index) => <div key={line.id} className="grid grid-cols-[28px_48px_minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-[var(--surface-soft)]/45 p-2 text-xs"><span className="grid h-6 w-6 place-items-center rounded-lg bg-[var(--brand-primary)]/8 text-[10px] font-extrabold text-[var(--brand-primary)]">{index + 1}</span>{line.image_file_url ? <img src={fileHref(line.image_file_url)} alt={line.item_name} className="h-10 w-12 rounded-lg border border-[var(--border-soft)] object-cover"/> : <span className="grid h-10 w-12 place-items-center rounded-lg border border-dashed border-[var(--border-soft)] text-[var(--text-soft)]"><ImageIcon size={14}/></span>}<div className="min-w-0"><p className="truncate font-bold"><span className={line.action === "ADD" ? "text-emerald-700" : "text-rose-600"}>{line.action === "ADD" ? "+ Penambahan" : "− Pengurangan"}</span> · {line.item_name}</p><p className="mt-0.5 truncate text-[10px] text-[var(--text-soft)]">{Number(line.quantity).toLocaleString("id-ID")} {line.unit_name} × {money(line.unit_price)}</p></div><span className="text-right font-bold tabular-nums">{money(line.subtotal_delta)}</span></div>)}</div>
        <div className="mt-3 grid gap-2 border-t border-[var(--border-soft)] pt-3 text-xs sm:grid-cols-3"><div><span className="text-[var(--text-soft)]">Nilai perubahan</span><p className="mt-1 font-bold tabular-nums">{money(item.grand_total_delta)}</p></div><div><span className="text-[var(--text-soft)]">Nilai sebelum perubahan</span><p className="mt-1 font-semibold tabular-nums">{money(item.previous_total)}</p></div><div><span className="text-[var(--text-soft)]">Nilai setelah addendum</span><p className="mt-1 font-bold tabular-nums text-[var(--brand-primary)]">{item.new_total == null ? "Dihitung saat disetujui" : money(item.new_total)}</p></div></div>
        {item.review_note && <p className="mt-2 rounded-lg bg-[var(--surface-soft)] p-2 text-xs">Catatan: {item.review_note}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          {item.status === "ACCEPTED" && <QuickAction label="Unduh PDF addendum" icon={Download} variant="secondary" size="sm" loading={saving} onClick={() => void onDownload(item.id)}/>}
          {item.status === "PENDING" && !item.requested_by_me && (isOwner || isSupplier) && <><QuickAction label="Setujui addendum" icon={FilePlus2} variant="primary" size="sm" loading={saving} onClick={() => { if (window.confirm("Setujui perubahan ini? Nilai SPK akan diperbarui dan addendum resmi diterbitkan.")) void onRespond(item.id, "ACCEPTED"); }}/><QuickAction label="Tolak" icon={Trash2} variant="danger" size="sm" loading={saving} onClick={() => { const note = window.prompt("Catatan penolakan addendum:"); if (note?.trim()) void onRespond(item.id, "REJECTED", note); }}/></>}
          {item.status === "PENDING" && item.requested_by_me && <span className="self-center text-[11px] text-amber-700">Menunggu persetujuan pihak lainnya.</span>}
        </div>
        <p className="mt-2 text-[10px] text-[var(--text-soft)]">Diajukan {item.requested_by_me ? "oleh Anda" : "oleh pihak lainnya"} · {dateLabel(item.created_at)}{(item.accepted_at ?? item.responded_at) ? ` · Diproses ${dateLabel(item.accepted_at ?? item.responded_at)}` : ""}</p>
      </div>) : <p className="rounded-xl border border-dashed border-[var(--border-soft)] p-4 text-center text-xs text-[var(--text-soft)]">Belum ada addendum SPK.</p>}
    </div>
    </>}
  </GlassCard>;
}
