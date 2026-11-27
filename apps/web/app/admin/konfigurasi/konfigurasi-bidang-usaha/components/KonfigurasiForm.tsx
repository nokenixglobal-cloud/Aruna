//======================================================
// apps\web\app\admin\konfigurasi\konfigurasi-bidang-usaha\components\KonfigurasiForm.tsx
//======================================================

"use client";

import { useMemo, useState } from "react";
import { ArrowRight, BriefcaseBusiness, Check, CircleAlert, FolderTree, Sparkles, X } from "lucide-react";
import { getIcon } from "@/constants/icons";
import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import type { KonfigurasiFormProps } from "../types/menu.types";

export default function KonfigurasiForm({ menus, onClose }: KonfigurasiFormProps) {
  const [bidangUsahaId, setBidangUsahaId] = useState("");
  const [menuId, setMenuId] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);

  const menuOptions = useMemo(
    () => menus.masterMenus
      .filter((menu) => menu.level === 2 && menu.is_visible !== false)
      .sort((a, b) => a.order_number - b.order_number)
      .map((menu) => ({
        value: menu.id,
        label: `${menu.label} • ${menu.key}`,
        icon: getIcon(menu.icon),
      })),
    [menus.masterMenus],
  );

  const selectedBidangUsaha = menus.availableBidangUsaha.find((item) => item.id === bidangUsahaId);
  const selectedMenu = menus.masterMenus.find((item) => item.id === menuId);
  const canSave = Boolean(bidangUsahaId && menuId) && !menus.saving;

  const handleSave = async () => {
    if (!bidangUsahaId || !menuId || menus.saving) return;
    setSaveError(null);
    try {
      await menus.createConfiguration(bidangUsahaId, menuId);
      onClose();
    } catch {
      setSaveError("Konfigurasi belum berhasil disimpan. Periksa kembali pilihan Anda lalu coba lagi.");
    }
  };

  return (
    <Drawer
      open
      size="md"
      onClose={onClose}
      title="Tambah konfigurasi"
      description="Tentukan menu utama yang akan tersedia untuk bidang usaha ini."
      showClose={!menus.saving}
      closeOnEscape={!menus.saving}
      closeOnOverlayClick={!menus.saving}
      footerClassName="bg-[var(--surface)]/95 py-4 shadow-[0_-16px_36px_-28px_rgba(15,23,42,0.8)] backdrop-blur-xl supports-[backdrop-filter]:bg-[var(--surface)]/85 pb-[calc(env(safe-area-inset-bottom)+1rem)]"
      footer={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="hidden min-w-0 items-center gap-2 text-xs text-[var(--text-soft)] sm:flex">
            <Sparkles size={15} className="shrink-0 text-[var(--primary)]" aria-hidden="true" />
            <span className="truncate">Pilihan dapat diubah kembali nanti.</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:ml-auto sm:w-[248px]">
            <ActionButton
              variant="outline"
              icon={X}
              fullWidth
              onClick={onClose}
              disabled={menus.saving}
            >
              Batal
            </ActionButton>
            <ActionButton
              icon={Check}
              fullWidth
              disabled={!canSave}
              loading={menus.saving}
              onClick={handleSave}
            >
              Simpan
            </ActionButton>
          </div>
        </div>
      }
    >
      <div className="space-y-5 pb-2">
        <div className="relative overflow-hidden rounded-2xl border border-[var(--primary)]/15 bg-[var(--brand-primary-soft)] p-4 sm:p-5">
          <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-[var(--primary)]/10 blur-2xl" />
          <div className="relative flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--primary)]/15 bg-[var(--surface)] text-[var(--primary)] shadow-sm">
              <FolderTree size={19} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">Satu konfigurasi, satu menu utama</p>
              <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                Pilih bidang usaha terlebih dahulu, lalu tentukan menu level 2 yang akan ditambahkan.
              </p>
            </div>
          </div>
        </div>

        <section className={`rounded-2xl border p-4 transition-colors ${bidangUsahaId ? "border-[var(--primary)]/25 bg-[var(--brand-primary-soft)]/40" : "border-[var(--border-soft)] bg-[var(--card)]"}`}>
          <div className="mb-4 flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--primary)] text-xs font-bold text-white shadow-sm">01</span>
            <div className="min-w-0 pt-0.5">
              <h3 className="text-sm font-semibold text-[var(--fg)]">Pilih bidang usaha</h3>
              <p className="mt-0.5 text-xs leading-5 text-[var(--text-soft)]">Konfigurasi menu akan berlaku untuk bidang usaha yang dipilih.</p>
            </div>
          </div>
          <SearchableSelect
            label="Bidang Usaha"
            placeholder="Cari dan pilih bidang usaha"
            value={bidangUsahaId}
            disabled={menus.saving}
            onChange={(value) => {
              setBidangUsahaId(String(value));
              setMenuId("");
              setSaveError(null);
            }}
            options={menus.availableBidangUsaha.map((item) => ({
              value: item.id,
              label: `${item.nama} • ${item.kode}`,
            }))}
          />
        </section>

        <section className={`rounded-2xl border p-4 transition-colors ${!bidangUsahaId ? "border-[var(--border-soft)] bg-[var(--surface-soft)]/60 opacity-70" : menuId ? "border-[var(--primary)]/25 bg-[var(--brand-primary-soft)]/40" : "border-[var(--border-soft)] bg-[var(--card)]"}`}>
          <div className="mb-4 flex items-start gap-3">
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold shadow-sm ${bidangUsahaId ? "bg-[var(--primary)] text-white" : "border border-[var(--border-soft)] bg-[var(--surface)] text-[var(--text-soft)]"}`}>02</span>
            <div className="min-w-0 pt-0.5">
              <h3 className="text-sm font-semibold text-[var(--fg)]">Pilih menu utama</h3>
              <p className="mt-0.5 text-xs leading-5 text-[var(--text-soft)]">Menu ini menjadi titik masuk fitur untuk bidang usaha tersebut.</p>
            </div>
          </div>
          <SearchableSelect
            label="Menu Level 2"
            placeholder={bidangUsahaId ? "Cari dan pilih menu" : "Pilih bidang usaha terlebih dahulu"}
            value={menuId}
            disabled={!bidangUsahaId || menus.saving}
            onChange={(value) => {
              setMenuId(String(value));
              setSaveError(null);
            }}
            options={menuOptions}
          />
        </section>

        {selectedBidangUsaha && selectedMenu && (
          <section aria-label="Ringkasan konfigurasi" className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
            <div className="mb-3 flex items-center gap-2 text-[var(--text-soft)]">
              <BriefcaseBusiness size={15} aria-hidden="true" />
              <p className="text-[10px] font-bold uppercase tracking-[0.14em]">Ringkasan</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 py-2.5">
                <p className="truncate text-xs font-semibold text-[var(--fg)]">{selectedBidangUsaha.nama}</p>
                <p className="mt-0.5 truncate text-[10px] text-[var(--text-soft)]">Bidang usaha · {selectedBidangUsaha.kode}</p>
              </div>
              <ArrowRight size={16} className="shrink-0 text-[var(--primary)]" aria-hidden="true" />
              <div className="min-w-0 flex-1 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 py-2.5">
                <p className="truncate text-xs font-semibold text-[var(--fg)]">{selectedMenu.label}</p>
                <p className="mt-0.5 truncate text-[10px] text-[var(--text-soft)]">Menu utama · {selectedMenu.key}</p>
              </div>
            </div>
          </section>
        )}

        {saveError && (
          <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-[var(--danger)]/25 bg-[var(--danger)]/5 p-3 text-xs leading-5 text-[var(--danger)]">
            <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p>{saveError}</p>
          </div>
        )}
      </div>
    </Drawer>
  );
}
