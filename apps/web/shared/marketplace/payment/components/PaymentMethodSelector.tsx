"use client";

import { useMemo, useState } from "react";
import { Banknote, Building2, CheckCircle2, CreditCard, FileCheck, Landmark, QrCode, ReceiptText, ShieldCheck, Smartphone, Wallet, type LucideIcon } from "lucide-react";
import Image from "next/image";
import IconWrapper from "@/components/ui/common/IconWrapper";
import type { MarketplaceBankAccount, MarketplacePaymentChoice, MarketplacePaymentMethod } from "../types/payment.types";
import { getPaymentMethodCategory, isBankPaymentMethod, isQrisPaymentMethod } from "../utils/payment.utils";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const PAYMENT_ICONS: Record<string, LucideIcon> = {
  banknote: Banknote,
  building2: Building2,
  qrcode: QrCode,
  wallet: Wallet,
  creditcard: CreditCard,
  receipttxt: ReceiptText,
  filecheck: FileCheck,
};

function resolveAsset(path?: string | null) {
  if (!path) return null;
  if (/^(https?:|data:)/i.test(path)) return path;
  if (typeof window === "undefined") return path;
  try { return new URL(path, new URL(API, window.location.origin).origin).toString(); }
  catch { return path; }
}

function MethodIcon({ method }: { method: MarketplacePaymentMethod }) {
  const [imageFailed, setImageFailed] = useState(false);
  const icon = method.icon?.trim();
  const looksLikeImage = Boolean(icon && (/^(https?:|data:)/i.test(icon) || icon.startsWith("/") || /\.(svg|png|jpe?g|webp|gif)(\?.*)?$/i.test(icon)));
  const iconName = icon?.toLowerCase().replace(/[^a-z0-9]/g, "");
  const label = `${method.type} ${method.code} ${method.name}`;
  const Icon = (iconName && PAYMENT_ICONS[iconName]) || (isQrisPaymentMethod(method)
    ? QrCode
    : /WALLET|EWALLET/i.test(label)
      ? Smartphone
      : /BANK|TRANSFER|VIRTUAL.?ACCOUNT|\bVA\b/i.test(label)
        ? Landmark
        : Banknote);
  const logo = looksLikeImage && !imageFailed ? resolveAsset(icon) : null;

  return logo
    ? <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-white p-2"><Image src={logo} alt="" width={48} height={48} unoptimized className="h-full w-full object-contain" onError={() => setImageFailed(true)} /></span>
    : <IconWrapper icon={Icon} variant="primary" size={21} className="!h-12 !w-12 !rounded-2xl border border-[var(--border-soft)]" />;
}

function BankLogo({ account }: { account: MarketplaceBankAccount }) {
  const [imageFailed, setImageFailed] = useState(false);
  const logo = !imageFailed ? resolveAsset(account.bank_logo) : null;
  return <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-soft)] bg-white p-2">
    {logo ? <Image src={logo} alt="" width={48} height={48} unoptimized className="h-full w-full object-contain" onError={() => setImageFailed(true)} /> : <Landmark size={20} className="text-[var(--primary)]" />}
  </span>;
}

export default function PaymentMethodSelector({
  methods,
  bankAccounts,
  value,
  onChange,
  title = "Metode pembayaran",
  description = "Pilih metode pembayaran yang tersedia.",
  compact = false,
  loading = false,
}: {
  methods: MarketplacePaymentMethod[];
  bankAccounts: MarketplaceBankAccount[];
  value: MarketplacePaymentChoice;
  onChange: (value: MarketplacePaymentChoice) => void;
  title?: string;
  description?: string;
  compact?: boolean;
  loading?: boolean;
}) {
  const activeMethod = methods.find((method) => method.id === value.payment_method_id) ?? null;
  const requiresBankAccount = activeMethod ? isBankPaymentMethod(activeMethod) : false;
  const selectedBank = useMemo(() => bankAccounts.find((account) => account.id === value.cash_account_id) ?? null, [bankAccounts, value.cash_account_id]);
  const updateMethod = (method: MarketplacePaymentMethod, selected: boolean) => {
    onChange({
      payment_method_id: method.id,
      cash_account_id: isBankPaymentMethod(method)
        ? selected && value.cash_account_id ? value.cash_account_id : bankAccounts[0]?.id ?? null
        : null,
    });
  };

  return <div className={compact ? "space-y-3" : "space-y-5"}>
    <div className="flex items-start gap-3">
      <span className={`rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] ${compact ? "p-2" : "p-2.5"}`}><CreditCard size={compact ? 17 : 20} /></span>
      <div><h3 className={`${compact ? "text-sm" : "text-lg"} font-bold text-[var(--fg)]`}>{title}</h3><p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{description}</p></div>
    </div>

    {loading ? <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface)] px-4 py-5 text-sm text-[var(--text-soft)]">Memuat metode pembayaran…</div>
      : methods.length === 0 ? <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4 text-sm leading-6 text-[var(--text-soft)]">Belum ada metode pembayaran System yang aktif dan dipublikasikan. Silakan hubungi admin untuk mengaktifkannya.</div>
        : <div className="grid gap-3 sm:grid-cols-2">
          {methods.map((method) => {
            const selected = method.id === value.payment_method_id;
            return <button key={method.id} type="button" aria-pressed={selected} onClick={() => updateMethod(method, selected)} className={`group flex min-h-[96px] items-center gap-3 rounded-2xl border p-3.5 text-left transition duration-200 ${selected ? "border-[var(--primary)] bg-[var(--primary)]/5 shadow-sm ring-2 ring-[var(--primary)]/15" : "border-[var(--border-soft)] bg-[var(--surface)] hover:-translate-y-0.5 hover:border-[var(--primary)]/45 hover:shadow-md"}`}>
              <MethodIcon method={method} />
              <span className="min-w-0 flex-1"><span className="mb-1 inline-flex rounded-full bg-[var(--surface-soft)] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[var(--text-soft)]">{getPaymentMethodCategory(method)}</span><strong className="block text-sm text-[var(--fg)]">{method.name}</strong><span className="mt-1 line-clamp-2 block text-xs leading-4 text-[var(--text-soft)]">{method.description || "Instruksi pembayaran ditampilkan setelah Anda melanjutkan."}</span></span>
              {selected && <CheckCircle2 size={18} className="shrink-0 text-[var(--primary)]" />}
            </button>;
          })}
        </div>}

    {activeMethod && requiresBankAccount && <section className="space-y-3 border-t border-[var(--border-soft)] pt-4">
      <div><h4 className="text-sm font-bold text-[var(--fg)]">Pilih rekening tujuan</h4><p className="mt-1 text-xs text-[var(--text-soft)]">Pilih rekening System untuk Virtual Account.</p></div>
      {bankAccounts.length ? <div className="grid gap-3 sm:grid-cols-2">
        {bankAccounts.map((account) => {
          const selected = account.id === value.cash_account_id;
          return <button key={account.id} type="button" aria-pressed={selected} onClick={() => onChange({ ...value, cash_account_id: account.id })} className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${selected ? "border-[var(--primary)] bg-[var(--primary)]/5 ring-2 ring-[var(--primary)]/15" : "border-[var(--border-soft)] bg-[var(--surface)] hover:border-[var(--primary)]/45"}`}>
            <BankLogo account={account} />
            <span className="min-w-0 flex-1"><strong className="block truncate text-sm text-[var(--fg)]">{account.bank_name || account.account_name}</strong><span className="mt-1 block truncate text-xs text-[var(--text-soft)]">{account.account_holder_name || account.account_name}</span>{account.account_number && <span className="mt-1 block font-mono text-xs text-[var(--text-soft)]">{account.account_number}</span>}</span>
            {selected && <CheckCircle2 size={18} className="shrink-0 text-[var(--primary)]" />}
          </button>;
        })}
      </div> : <p className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 text-sm text-[var(--text-soft)]">Belum ada rekening bank System yang aktif.</p>}
      {selectedBank && <div className="flex items-start gap-2 rounded-xl bg-[var(--surface-soft)] px-3 py-2.5 text-xs leading-5 text-[var(--text-soft)]"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-[var(--primary)]" />Rekening terpilih: {selectedBank.bank_name || selectedBank.account_name} · {selectedBank.account_holder_name || selectedBank.account_name}</div>}
    </section>}

    {activeMethod && isQrisPaymentMethod(activeMethod) && <p className="rounded-xl border border-[var(--primary)]/20 bg-[var(--primary)]/5 px-4 py-3 text-xs leading-5 text-[var(--text-soft)]">QR pembayaran akan ditampilkan setelah instruksi berhasil dibuat.</p>}
  </div>;
}
