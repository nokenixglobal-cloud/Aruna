import Link from "next/link";
import { ArrowUpRight, ShieldAlert } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import AdminMenuIndexPage from "../components/AdminMenuIndexPage";

export default function AdminSettingsHomePage() {
  return (
    <div className="space-y-5">
      <AdminMenuIndexPage
        baseRoute="/admin/settings"
        title="Pengaturan Admin"
        subtitle="Kelola notifikasi operasional, jejak aktivitas, dan keamanan administrator sesuai hak akses Anda."
        icon="settings"
      />
      <Link href="/admin/settings/aksi-sensitif" className="block">
        <GlassCard mode="glass" className="flex items-center gap-4 p-5 transition hover:border-[var(--primary)]/30 hover:bg-[var(--surface-soft)]">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
            <ShieldAlert size={21} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-[var(--fg)]">Aksi Sensitif System</span>
            <span className="mt-1 block text-xs text-[var(--text-soft)]">Contoh pengaturan konfirmasi untuk tindakan berisiko tinggi. Masih berupa dummy.</span>
          </span>
          <ArrowUpRight size={18} className="shrink-0 text-[var(--text-soft)]" />
        </GlassCard>
      </Link>
    </div>
  );
}
