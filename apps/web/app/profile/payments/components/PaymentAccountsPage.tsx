//================================================================
//apps\web\app\profile\payments\components\PaymentAccountsPage.tsx
//================================================================
"use client";

import {
  Building2,
  CreditCard,
  Hash,
  Landmark,
  Plus,
  Power,
  Trash2,
  UserRound,
} from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";
import { usePaymentAccounts } from "../hooks/usePaymentAccounts";

export default function PaymentAccountsPage() {
  const state = usePaymentAccounts();

  const footer = (
    <div className="flex w-full gap-3 sm:w-auto">
      <ActionButton
        variant="outline"
        className="flex-1 sm:flex-none"
        disabled={state.loading}
        onClick={state.closeForm}
      >
        Batal
      </ActionButton>
      <ActionButton
        variant="primary"
        className="flex-1 sm:flex-none"
        loading={state.loading}
        disabled={state.loading}
        onClick={() => void state.save()}
      >
        Simpan Rekening
      </ActionButton>
    </div>
  );

  return (
    <div className="space-y-5 pb-28">
      <header className="flex items-start gap-3 px-1 py-1">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
          <CreditCard size={20} />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-[var(--fg)]">Rekening Pembayaran</h2>
          <p className="mt-1 max-w-3xl text-sm leading-5 text-[var(--text-soft)]">
            Kelola rekening bank untuk menerima pengembalian dana dan kebutuhan pembayaran akun.
          </p>
        </div>
      </header>

      {state.error && (
        <div role="alert" className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {state.error}
        </div>
      )}

      {state.loadingAccounts ? (
        <GlassCard className="!p-8 text-center text-sm text-[var(--text-soft)]">
          Memuat rekening…
        </GlassCard>
      ) : state.accounts.length === 0 ? (
        <GlassCard className="!p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
            <Landmark size={22} />
          </span>
          <h3 className="mt-3 text-sm font-semibold text-[var(--fg)]">Belum ada rekening tersimpan</h3>
          <p className="mt-1 text-sm text-[var(--text-soft)]">Tambahkan rekening agar informasi pembayaran Anda siap digunakan.</p>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {state.accounts.map((account) => (
            <GlassCard key={account.id} className={`!p-4 sm:!p-5 ${account.is_active ? "" : "opacity-65"}`}>
              <div className="flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => state.beginEdit(account)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  aria-label={`Ubah rekening ${account.provider}`}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
                    <Landmark size={20} />
                  </span>
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2 font-semibold text-[var(--fg)]">
                      {account.provider}
                      {account.is_primary && <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">Utama</span>}
                      {!account.is_active && <span className="rounded-full bg-slate-500/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--text-soft)]">Nonaktif</span>}
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-[var(--text-soft)]">{account.account_name}</span>
                    <span className="mt-1 block text-xs tracking-[0.16em] text-[var(--text-soft)]">•••• •••• {account.account_number.slice(-4)}</span>
                  </span>
                </button>
                <div className="flex shrink-0 items-center gap-1">
                  <ActionButton
                    variant="ghost"
                    size="sm"
                    icon={Power}
                    title={account.is_active ? "Nonaktifkan rekening" : "Aktifkan rekening"}
                    aria-label={account.is_active ? "Nonaktifkan rekening" : "Aktifkan rekening"}
                    loading={state.busyAccountId === account.id}
                    disabled={Boolean(state.busyAccountId)}
                    onClick={() => void state.toggleActive(account)}
                  />
                  <ActionButton
                    variant="ghost"
                    size="sm"
                    icon={Trash2}
                    title="Hapus rekening"
                    aria-label="Hapus rekening"
                    className="!text-rose-600 hover:!bg-rose-500/10"
                    disabled={Boolean(state.busyAccountId)}
                    onClick={() => state.setDeleteTarget(account)}
                  />
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {state.formOpen && (
        <GlassCard mode="glass" className="!p-4 sm:!p-5">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
              <Building2 size={17} />
            </span>
            <h3 className="text-sm font-semibold text-[var(--fg)]">
              {state.selectedId ? "Ubah rekening" : "Rekening baru"}
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <TextInput
              label="Nama Bank"
              placeholder="Contoh: Bank Mandiri"
              iconLeft={<Landmark size={16} />}
              autoComplete="organization"
              value={state.form.provider}
              onChange={(value) => state.setForm((form) => ({ ...form, provider: value }))}
            />
            <TextInput
              label="Nama Pemilik Rekening"
              placeholder="Nama sesuai rekening"
              iconLeft={<UserRound size={16} />}
              autoComplete="name"
              value={state.form.account_name}
              onChange={(value) => state.setForm((form) => ({ ...form, account_name: value }))}
            />
            <TextInput
              label="Nomor Rekening"
              placeholder="Masukkan nomor rekening"
              iconLeft={<Hash size={16} />}
              inputMode="numeric"
              autoComplete="off"
              value={state.form.account_number}
              onChange={(value) => state.setForm((form) => ({
                ...form,
                account_number: value.replace(/[^0-9]/g, ""),
              }))}
            />
          </div>
        </GlassCard>
      )}

      <StickyActionCard
        icon={<CreditCard size={17} />}
        title={state.formOpen ? (state.selectedId ? "Ubah rekening" : "Rekening baru") : "Rekening Pembayaran"}
        description={state.formOpen
          ? "Isi nama bank, pemilik, dan nomor rekening."
          : "Kelola rekening bank untuk pembayaran akun."}
        className="bottom-3"
        actionsClassName="flex-col-reverse sm:flex-row [&>button]:w-full sm:[&>button]:w-auto"
        actions={state.formOpen ? footer : (
          <ActionButton variant="primary" icon={Plus} onClick={state.beginCreate}>
            Tambah Rekening Baru
          </ActionButton>
        )}
      />

      <BaseModal
        open={Boolean(state.deleteTarget)}
        onClose={() => !state.busyAccountId && state.setDeleteTarget(null)}
        title="Hapus rekening?"
        subtitle={state.deleteTarget ? `${state.deleteTarget.provider} · ${state.deleteTarget.account_name}` : undefined}
        icon={<Trash2 size={18} />}
        role="alertdialog"
        closeOnOverlay={!state.busyAccountId}
        closeOnEsc={!state.busyAccountId}
        footer={(
          <div className="flex w-full gap-3">
            <ActionButton variant="outline" fullWidth disabled={Boolean(state.busyAccountId)} onClick={() => state.setDeleteTarget(null)}>Batal</ActionButton>
            <ActionButton variant="danger" fullWidth loading={Boolean(state.busyAccountId)} disabled={Boolean(state.busyAccountId)} onClick={() => void state.removeAccount()}>Hapus rekening</ActionButton>
          </div>
        )}
      >
        <p className="text-sm text-[var(--text-soft)]">Rekening ini akan dihapus dari akun Anda secara permanen.</p>
      </BaseModal>
    </div>
  );
}
