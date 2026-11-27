"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Crown, KeyRound, MapPinned, Plus, ShieldCheck, Trash2, Users } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";
import { useAdmins } from "../hooks/useAdmins";
import type { SystemAdmin } from "../types/admin.types";
import AdminsTable from "./AdminsTable";

type PendingAction = { kind: "reset" | "delete"; row: SystemAdmin } | null;
type ActionFeedback = { title: string; description: string; developmentLink?: string; error?: boolean } | null;

export default function AdminsPage() {
  const { admins, loading, error, reload, remove, resetPassword } = useAdmins();
  const [pending, setPending] = useState<PendingAction>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<ActionFeedback>(null);

  const stats = useMemo(() => {
    const scopeFor = (item: SystemAdmin) => {
      const assignedScope = String(item.admin_scope_level ?? "").toUpperCase();
      const role = String(item.role ?? "").toUpperCase();
      if (role.includes("SUPER_ADMIN")) return "SUPER_ADMIN";
      return assignedScope || "UNASSIGNED";
    };
    return {
      superAdmins: admins.filter((item) => scopeFor(item) === "SUPER_ADMIN").length,
      headOfficeAdmins: admins.filter((item) => scopeFor(item) === "GLOBAL").length,
      provinceAdmins: admins.filter((item) => scopeFor(item) === "PROVINCE").length,
      kabupatenAdmins: admins.filter((item) => scopeFor(item) === "KABUPATEN").length,
    };
  }, [admins]);

  async function confirmAction() {
    if (!pending) return;
    setBusy(true);
    setFeedback(null);
    try {
      if (pending.kind === "delete") {
        await remove(pending.row);
        setFeedback({ title: "Administrator dinonaktifkan", description: "Akun admin berhasil dinonaktifkan dan role sistemnya dicabut. Jejak penugasan tetap tersimpan." });
      } else {
        const result = await resetPassword(pending.row);
        setFeedback({
          title: result.emailSent ? "Tautan password terkirim" : "Permintaan tautan diproses",
          description: result.message || "Tautan pengaturan password sudah diproses.",
          ...(result.developmentLink ? { developmentLink: result.developmentLink } : {}),
        });
      }
      setPending(null);
    } catch (cause) {
      setPending(null);
      setFeedback({
        title: "Aksi belum berhasil",
        description: cause instanceof Error ? cause.message : "Aksi administrator gagal diproses.",
        error: true,
      });
    } finally {
      setBusy(false);
    }
  }

  return <div className="space-y-5 pb-28">
    <PageHeader title="Administrators" subtitle="Atur administrator sistem, wilayah penugasan, dan jejak pembuatannya." icon={Crown} gradient />
    {error && <div role="alert" className="rounded-xl border border-[var(--danger)]/25 bg-[var(--danger)]/5 px-4 py-3 text-sm text-[var(--danger)]">{error}</div>}

    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard title="Super Admin" value={loading ? "—" : stats.superAdmins} note="Akses global sistem" icon={<Crown size={18} />} variant="leadership" size="sm" />
      <StatCard title="Admin Pusat" value={loading ? "—" : stats.headOfficeAdmins} note="Cakupan lintas wilayah" icon={<ShieldCheck size={18} />} variant="info" size="sm" />
      <StatCard title="Admin Provinsi" value={loading ? "—" : stats.provinceAdmins} note="Mencakup semua kabupaten/kota di provinsi" icon={<MapPinned size={18} />} variant="info" size="sm" />
      <StatCard title="Admin Kabupaten/Kota" value={loading ? "—" : stats.kabupatenAdmins} note="Terbatas pada wilayah yang ditugaskan" icon={<Users size={18} />} variant="success" size="sm" />
    </div>

    <GlassCard mode="glass" className="p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-3 border-b border-[var(--border-soft)] pb-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Users size={19} /></span>
        <div className="min-w-0"><h2 className="font-bold text-[var(--fg)]">Daftar Administrator</h2><p className="text-xs text-[var(--text-soft)]">Admin Provinsi mencakup seluruh kabupaten/kota dalam provinsinya. Admin Kabupaten/Kota hanya mencakup wilayah yang ditugaskan.</p></div>
        <span className="ml-auto shrink-0 rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1 text-xs font-semibold text-[var(--text-soft)]">{loading ? "—" : `${admins.length} admin`}</span>
      </div>
      <AdminsTable rows={admins} loading={loading} onReset={(row) => setPending({ kind: "reset", row })} onDelete={(row) => setPending({ kind: "delete", row })} />
      <div className="mt-3 flex justify-end"><button type="button" onClick={() => void reload()} className="text-xs font-semibold text-[var(--brand-primary)]">Muat ulang</button></div>
    </GlassCard>

    <StickyActionCard icon={<ShieldCheck size={16} />} title="Pengelolaan administrator" description="Pembuatan dan pengaturan cakupan admin dilakukan oleh Super Admin." action={<Link href="/admin/admins/add"><ActionButton icon={Plus} size="sm">Tambah Admin Wilayah</ActionButton></Link>} />

    <BaseModal open={Boolean(pending)} onClose={() => !busy && setPending(null)} title={pending?.kind === "delete" ? "Nonaktifkan administrator?" : "Kirim tautan pengaturan password?"} subtitle={pending?.row.nama || pending?.row.email || "Administrator"} icon={pending?.kind === "delete" ? <Trash2 size={18} /> : <KeyRound size={18} />} closeOnOverlay={!busy} closeOnEsc={!busy} footer={<div className="flex gap-3"><button type="button" disabled={busy} onClick={() => setPending(null)} className="flex-1 rounded-xl border border-[var(--border-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--fg)]">Batal</button><button type="button" disabled={busy} onClick={() => void confirmAction()} className="flex-1 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--primary-foreground)] disabled:opacity-50">{busy ? "Memproses…" : "Konfirmasi"}</button></div>}>
      <p className="text-sm leading-6 text-[var(--text-soft)]">{pending?.kind === "delete" ? "Akun akan dinonaktifkan dan role sistemnya dicabut. Jejak penugasan tetap tersimpan." : "Tautan sekali pakai akan dikirim ke email admin agar ia dapat membuat password sendiri. Untuk admin yang belum aktivasi, tautan berlaku 24 jam."}</p>
    </BaseModal>
    <BaseModal
      open={Boolean(feedback)}
      onClose={() => setFeedback(null)}
      title={feedback?.title}
      subtitle={feedback?.error ? "Periksa informasi berikut." : undefined}
      icon={feedback?.error ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
      closeOnOverlay={false}
      footer={<ActionButton variant="primary" size="md" fullWidth onClick={() => setFeedback(null)}>Tutup</ActionButton>}
    >
      <div className="space-y-3 text-sm leading-6 text-[var(--text-soft)]">
        <p>{feedback?.description}</p>
        {feedback?.developmentLink && (
          <a href={feedback.developmentLink} target="_blank" rel="noreferrer" className="inline-flex break-all font-semibold text-[var(--brand-primary)] underline underline-offset-4">
            Buka tautan pengaturan password (lokal)
          </a>
        )}
      </div>
    </BaseModal>
  </div>;
}
