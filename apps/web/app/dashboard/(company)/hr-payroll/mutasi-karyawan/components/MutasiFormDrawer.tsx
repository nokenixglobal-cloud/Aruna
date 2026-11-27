"use client";

import { useMemo, useState } from "react";
import {
  ArrowRightLeft,
  BriefcaseBusiness,
  Building2,
  FileText,
  MapPin,
  RotateCcw,
  Send,
  UserRound,
} from "lucide-react";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import GlassCard from "@/components/ui/cards/GlassCard";
import SearchableSelect, { type SearchableOption } from "@/components/ui/forms/SearchableSelect";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import MutasiActionDialog from "./MutasiActionDialog";
import { useMutasiFormOptions } from "../hooks/useMutasiFormOptions";
import { createMutasi } from "../services/mutasiService";
import { useMutasiPlacementOptions } from "../hooks/useMutasiPlacementOptions";
import type { MutasiDialogKind, MutasiFormValues } from "../types/mutasi";

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
};

type DialogState = {
  kind: MutasiDialogKind;
  title: string;
  description: string;
  confirmLabel?: string;
  action: "submit" | "discard" | "feedback";
};

const EMPTY_FORM: MutasiFormValues = {
  manpower_id: "",
  jabatan_id: "",
  unit_usaha_id: "",
  alasan: "",
};

export default function MutasiFormDrawer({ open, onClose, onCreated }: Props) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const { manpower, jabatan, company, loading, error, reload } = useMutasiFormOptions();
  const {
    placements,
    loading: placementsLoading,
    error: placementsError,
  } = useMutasiPlacementOptions(form.jabatan_id);

  const selectedEmployee = manpower.find((employee) => employee.id === form.manpower_id);
  const employeeOptions: SearchableOption[] = manpower.map((employee) => ({
    value: employee.id,
    label: `${employee.nama}${employee.jabatan_name ? ` · ${employee.jabatan_name}` : ""}`,
  }));
  const positionOptions: SearchableOption[] = jabatan
    .filter((item) => item.is_active !== false)
    .map((item) => ({ value: item.id, label: item.name }));
  const placementOptions = useMemo<SearchableOption[]>(() => {
    const seen = new Set<string>();
    return placements.flatMap((placement) => {
      const value = placement.unit_id || "__company__";
      if (seen.has(value)) return [];
      seen.add(value);
      return [{
        value,
        label: placement.unit_id
          ? placement.unit_name || "Unit Usaha"
          : `${company?.company_name || "Company"} · Kantor Pusat`,
      }];
    });
  }, [company?.company_name, placements]);
  const hasSelectedPlacement = placementOptions.some((option) => option.value === form.unit_usaha_id);
  const isDirty = Object.values(form).some(Boolean);

  const update = <K extends keyof MutasiFormValues>(key: K, value: MutasiFormValues[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const closeDrawer = () => {
    if (saving) return;
    if (!isDirty) {
      setForm(EMPTY_FORM);
      onClose();
      return;
    }
    setDialog({
      kind: "warning",
      title: "Batalkan pengajuan?",
      description: "Data mutasi yang sudah diisi akan dibuang.",
      confirmLabel: "Ya, batalkan",
      action: "discard",
    });
  };

  const submit = () => {
    if (!form.manpower_id || !form.jabatan_id || !hasSelectedPlacement) {
      setDialog({
        kind: "error",
        title: "Data belum lengkap",
        description: "Pilih karyawan, jabatan tujuan, dan penempatan yang tersedia untuk jabatan tersebut.",
        action: "feedback",
      });
      return;
    }
    setDialog({
      kind: "confirm",
      title: "Ajukan mutasi karyawan?",
      description: "Jika Approval Mutasi Karyawan aktif, pengajuan menunggu persetujuan. Jika nonaktif, mutasi langsung diterapkan.",
      confirmLabel: "Kirim Pengajuan",
      action: "submit",
    });
  };

  const confirmDialog = async () => {
    if (!dialog) return;
    if (dialog.action === "discard") {
      setDialog(null);
      setForm(EMPTY_FORM);
      onClose();
      return;
    }
    if (dialog.action !== "submit") {
      setDialog(null);
      return;
    }

    setSaving(true);
    try {
      const result = await createMutasi(form);
      onCreated();
      setDialog({
        kind: "success",
        title: result.approval_required ? "Pengajuan mutasi terkirim" : "Mutasi berhasil diterapkan",
        description: result.message || (result.approval_required
          ? "Pengajuan menunggu persetujuan di Approval Center."
          : "Perubahan jabatan dan penempatan telah diterapkan."),
        action: "feedback",
      });
    } catch (saveError) {
      setDialog({
        kind: "error",
        title: "Pengajuan gagal dikirim",
        description: saveError instanceof Error ? saveError.message : "Terjadi kendala saat mengirim pengajuan. Silakan coba lagi.",
        action: "feedback",
      });
    } finally {
      setSaving(false);
    }
  };

  const closeDialog = () => {
    const wasSuccess = dialog?.kind === "success";
    setDialog(null);
    if (wasSuccess) {
      setForm(EMPTY_FORM);
      onClose();
    }
  };

  return (
    <>
      <Drawer
        open={open}
        onClose={closeDrawer}
        size="lg"
        title="Ajukan Mutasi Karyawan"
        description="Pilih karyawan, jabatan tujuan, dan penempatan baru."
        closeOnOverlayClick={!saving}
        closeOnEscape={!saving}
        footer={(
          <div className="flex w-full gap-3">
            <ActionButton
              variant="secondary"
              icon={RotateCcw}
              className="flex-1 justify-center"
              onClick={closeDrawer}
              disabled={saving}
            >
              Batal
            </ActionButton>
            <ActionButton
              icon={Send}
              className="flex-1 justify-center"
              onClick={submit}
              loading={saving}
              disabled={
                loading || Boolean(error) || manpower.length === 0 ||
                !form.manpower_id || !form.jabatan_id || placementsLoading || Boolean(placementsError) ||
                !hasSelectedPlacement
              }
            >
              Ajukan Mutasi
            </ActionButton>
          </div>
        )}
      >
        <div className="space-y-5 text-[var(--fg)]">
          {error ? (
            <EmptyState
              title="Data formulir belum dapat dimuat"
              description={error}
              action={<ActionButton size="sm" icon={RotateCcw} onClick={() => void reload()}>Coba Lagi</ActionButton>}
            />
          ) : loading ? (
            <GlassCard className="p-5 text-center text-sm text-[var(--text-soft)]">Memuat data karyawan dan jabatan…</GlassCard>
          ) : manpower.length === 0 ? (
            <EmptyState title="Tidak ada karyawan aktif" description="Mutasi hanya dapat diajukan untuk karyawan yang sudah disetujui dan masih aktif." />
          ) : (
            <>
              <div className="flex items-start gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
                  <ArrowRightLeft size={18} />
                </span>
                <div>
                  <p className="text-sm font-bold">Perubahan Penempatan</p>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Perubahan baru diterapkan setelah disetujui jika approval aktif pada konfigurasi.</p>
                </div>
              </div>

              <SearchableSelect
                label="Karyawan"
                placeholder="Pilih karyawan aktif"
                options={employeeOptions}
                value={form.manpower_id}
                onChange={(value) => update("manpower_id", String(value))}
                icon={<UserRound size={15} />}
                required
              />

              {selectedEmployee && (
                <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-2.5 text-xs leading-5 text-[var(--text-soft)]">
                  <span className="font-semibold text-[var(--fg)]">Posisi saat ini:</span> {selectedEmployee.jabatan_name || "Belum tercatat"}
                  <span className="mx-2">·</span>
                  <span className="font-semibold text-[var(--fg)]">Penempatan:</span> {selectedEmployee.penempatan_name || "Kantor Pusat"}
                </div>
              )}

              <SearchableSelect
                label="Jabatan Tujuan"
                placeholder="Pilih jabatan tujuan"
                options={positionOptions}
                value={form.jabatan_id}
                onChange={(value) => setForm((current) => ({
                  ...current,
                  jabatan_id: String(value),
                  unit_usaha_id: "",
                }))}
                icon={<BriefcaseBusiness size={15} />}
                required
              />

              <SearchableSelect
                label="Penempatan Tujuan"
                placeholder={
                  !form.jabatan_id
                    ? "Pilih jabatan terlebih dahulu"
                    : placementsLoading
                      ? "Memuat penempatan jabatan…"
                      : "Pilih penempatan jabatan"
                }
                options={placementOptions}
                value={form.unit_usaha_id}
                onChange={(value) => update("unit_usaha_id", String(value))}
                icon={<MapPin size={15} />}
                disabled={!form.jabatan_id || placementsLoading || Boolean(placementsError) || placementOptions.length === 0}
                error={placementsError || undefined}
                emptyMessage="Tidak ada penempatan untuk jabatan ini"
                helperText={
                  !form.jabatan_id
                    ? "Pilih jabatan tujuan untuk melihat Company atau unit yang memiliki jabatan tersebut."
                    : placementsLoading
                      ? "Memuat Company dan unit yang memiliki jabatan ini."
                      : placementsError
                        ? undefined
                        : placementOptions.length === 0
                          ? "Jabatan ini belum ditempatkan di Company atau unit mana pun."
                          : "Hanya penempatan aktif untuk jabatan ini yang ditampilkan."
                }
              />

              <TextAreaInput
                label="Alasan Mutasi"
                value={form.alasan}
                onChange={(value) => update("alasan", value)}
                placeholder="Jelaskan alasan perubahan jabatan atau penempatan"
                rows={3}
                iconLeft={<FileText size={15} />}
              />

              <GlassCard className="flex items-start gap-3 p-4">
                <Building2 size={17} className="mt-0.5 shrink-0 text-[var(--primary)]" />
                <p className="text-xs leading-5 text-[var(--text-soft)]">
                  Data karyawan dan jabatan asal tetap tercatat. Persetujuan mengikuti pengaturan Approval untuk menu Mutasi Karyawan.
                </p>
              </GlassCard>
            </>
          )}
        </div>
      </Drawer>

      {dialog && (
        <MutasiActionDialog
          open
          kind={dialog.kind}
          title={dialog.title}
          description={dialog.description}
          confirmLabel={dialog.confirmLabel}
          loading={saving}
          onClose={closeDialog}
          onConfirm={() => void confirmDialog()}
        />
      )}
    </>
  );
}
