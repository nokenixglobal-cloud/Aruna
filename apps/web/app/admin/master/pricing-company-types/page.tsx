"use client";

import { useState } from "react";
import { ArrowLeft, Building2, CalendarDays, Check, DollarSign, Plus, Trash2, Wallet, X } from "lucide-react";
import { useRouter } from "next/navigation";
import AdminGuard from "../../adminGuard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import StatCard from "@/components/ui/cards/StatCard";
import Drawer from "@/components/Drawer";
import BaseModal from "@/components/modals/BaseModal";
import usePricingCompanyTypes from "./hooks/usePricingCompanyTypes";
import { CompanyTypePricingEmpty, CompanyTypePricingForm, CompanyTypePricingList } from "./components";
import type { CompanyTypePricingRow } from "./types/pricing-company-types.types";

function money(value: number) {
  return `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
}

export default function PricingCompanyTypesPage() {
  const router = useRouter();
  const pricing = usePricingCompanyTypes();
  const [deleteTarget, setDeleteTarget] = useState<CompanyTypePricingRow | null>(null);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);

  const configured = pricing.rows.filter((row) => row.monthlyId || row.yearlyId).length;
  const monthlyTotal = pricing.rows.reduce((total, row) => total + Number(row.monthlyPrice || 0), 0);
  const yearlyTotal = pricing.rows.reduce((total, row) => total + Number(row.yearlyPrice || 0), 0);
  const canSubmit = Boolean(
    pricing.form.companyTypeId &&
    (pricing.form.monthlyPrice > 0 || pricing.form.yearlyPrice > 0),
  );

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const removed = await pricing.remove(deleteTarget);
    if (removed) setDeleteTarget(null);
  };

  const confirmSave = async () => {
    // Close the confirmation overlay before closing the drawer. Both components
    // lock body scrolling; releasing them in the same render can leave the
    // drawer's previous `overflow: hidden` value behind.
    setShowSaveConfirm(false);
    await new Promise<void>((resolve) => {
      window.requestAnimationFrame(() => resolve());
    });

    const saved = await pricing.submit();
    if (!saved) setShowSaveConfirm(true);
  };

  return (
    <AdminGuard>
      <div className="space-y-6 px-2 pb-28">
        <PageHeader
          title="Harga Company Types"
          subtitle="Atur biaya bulanan dan tahunan yang dikenakan satu kali untuk setiap Company."
          icon={Wallet}
          actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push("/admin/master")}>Kembali</ActionButton>}
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard title="Company Type" value={pricing.companyTypes.length} icon={Building2} variant="info" note="Jenis badan usaha terdaftar" />
          <StatCard title="Harga Bulanan" value={money(monthlyTotal)} icon={CalendarDays} variant="success" note="Akumulasi harga yang telah diatur" />
          <StatCard title="Harga Tahunan" value={money(yearlyTotal)} icon={DollarSign} variant="governance" note={`${configured} dari ${pricing.rows.length} Company Type memiliki harga`} />
        </div>

        {pricing.error && !pricing.openForm && <div role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{pricing.error}</div>}

        {pricing.rows.length === 0 && !pricing.loading ? (
          <CompanyTypePricingEmpty />
        ) : (
          <CompanyTypePricingList items={pricing.rows} loading={pricing.loading} onEdit={pricing.openEdit} onDelete={setDeleteTarget} />
        )}

        <StickyActionCard
          icon={<Wallet size={18} />}
          title="Pengaturan Harga Company Type"
          description="Simpan tarif bulanan dan tahunan untuk Company Type yang belum memiliki harga."
          action={(
            <ActionButton icon={Plus} onClick={pricing.openCreate} disabled={!pricing.availableTypes.length || pricing.loading}>
              {pricing.availableTypes.length ? "Atur Harga" : "Semua Harga Sudah Diatur"}
            </ActionButton>
          )}
        />

        <Drawer
          open={pricing.openForm}
          onClose={() => !pricing.saving && !showSaveConfirm && pricing.closeForm()}
          size="md"
          title={pricing.selected ? `Harga ${pricing.selected.nama}` : "Atur Harga Company Type"}
          description="Tetapkan tarif bulanan dan tahunan untuk satu Company."
          showClose={!pricing.saving && !showSaveConfirm}
          closeOnEscape={!pricing.saving && !showSaveConfirm}
          closeOnOverlayClick={!pricing.saving && !showSaveConfirm}
          footer={(
            <div className="grid grid-cols-2 gap-2">
              <ActionButton variant="outline" icon={X} fullWidth disabled={pricing.saving} onClick={pricing.closeForm}>Batal</ActionButton>
              <ActionButton icon={Check} fullWidth loading={pricing.saving} disabled={pricing.saving || !canSubmit} onClick={() => setShowSaveConfirm(true)}>Simpan Harga</ActionButton>
            </div>
          )}
        >
          <div className="space-y-4">
            {pricing.error && <div role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">{pricing.error}</div>}
            <CompanyTypePricingForm companyTypes={pricing.availableTypes} form={pricing.form} loading={pricing.saving} isEditing={Boolean(pricing.selected)} onChange={pricing.updateField} />
          </div>
        </Drawer>

        <BaseModal
          open={showSaveConfirm}
          onClose={() => !pricing.saving && setShowSaveConfirm(false)}
          title="Konfirmasi Simpan Harga"
          subtitle="Pastikan tarif Company Type sudah benar sebelum disimpan."
          icon={<Check size={18} />}
          size="sm"
          role="alertdialog"
          closeOnOverlay={!pricing.saving}
          closeOnEsc={!pricing.saving}
          footer={(
            <div className="grid w-full grid-cols-2 gap-2">
              <ActionButton variant="outline" icon={X} fullWidth disabled={pricing.saving} onClick={() => setShowSaveConfirm(false)}>Periksa Lagi</ActionButton>
              <ActionButton icon={Check} fullWidth loading={pricing.saving} disabled={pricing.saving || !canSubmit} onClick={() => void confirmSave()}>{pricing.saving ? "Menyimpan…" : "Ya, Simpan"}</ActionButton>
            </div>
          )}
        >
          <div className="space-y-3 text-sm leading-6 text-[var(--text-soft)]">
            <p>Harga untuk <strong className="text-[var(--fg)]">{pricing.companyTypes.find((item) => item.id === pricing.form.companyTypeId)?.nama || "Company Type"}</strong> akan disimpan.</p>
            <p>Bulanan: <strong className="text-[var(--fg)]">{pricing.form.monthlyPrice > 0 ? money(pricing.form.monthlyPrice) : "Tidak diatur"}</strong></p>
            <p>Tahunan: <strong className="text-[var(--fg)]">{pricing.form.yearlyPrice > 0 ? money(pricing.form.yearlyPrice) : "Tidak diatur"}</strong></p>
            {pricing.error && <p role="alert" className="text-xs text-rose-600 dark:text-rose-300">{pricing.error}</p>}
          </div>
        </BaseModal>

        <BaseModal
          open={Boolean(deleteTarget)}
          onClose={() => !pricing.saving && setDeleteTarget(null)}
          title="Hapus Harga Company Type"
          subtitle="Konfirmasi penghapusan konfigurasi harga."
          icon={<Trash2 size={18} />}
          size="sm"
          role="alertdialog"
          closeOnOverlay={!pricing.saving}
          closeOnEsc={!pricing.saving}
          footer={(
            <div className="grid w-full grid-cols-2 gap-2">
              <ActionButton variant="outline" icon={X} fullWidth disabled={pricing.saving} onClick={() => setDeleteTarget(null)}>Batal</ActionButton>
              <ActionButton variant="danger" icon={Trash2} fullWidth loading={pricing.saving} disabled={pricing.saving} onClick={() => void confirmDelete()}>{pricing.saving ? "Menghapus…" : "Hapus Harga"}</ActionButton>
            </div>
          )}
        >
          <p className="text-sm leading-6 text-[var(--text-soft)]">Harga bulanan dan tahunan untuk <strong className="text-[var(--fg)]">{deleteTarget?.nama}</strong> akan dihapus. Data Company Type tidak ikut terhapus.</p>
          {pricing.error && <p role="alert" className="mt-3 text-xs text-rose-600">{pricing.error}</p>}
        </BaseModal>
      </div>
    </AdminGuard>
  );
}
