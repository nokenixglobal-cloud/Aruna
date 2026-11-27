"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Building2, Check, CircleUserRound, MapPin, ReceiptText } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import BaseModal from "@/components/modals/BaseModal";
import { getUserDetail } from "../services/users.service";

type UserDetail = {
  user: Record<string, any>;
  company: Record<string, any> | null;
  units: Record<string, any>[];
  transactions: Record<string, any>[];
  approval: Record<string, any> | null;
  organizer: Record<string, any> | null;
};

type TransactionRow = Record<string, any>;

const transactionColumns: DataTableColumn<TransactionRow>[] = [
  { key: "type", label: "Jenis", render: (row) => row.type || row.description || "Transaksi" },
  { key: "created_at", label: "Tanggal", render: (row) => row.created_at ? new Date(row.created_at).toLocaleString("id-ID") : "—" },
  { key: "amount", label: "Nilai (Rp)", align: "right", render: (row) => Number(row.amount || 0).toLocaleString("id-ID") },
  { key: "status", label: "Status", render: (row) => row.status || "—" },
];

function DetailItem({ label, value }: { label: string; value: unknown }) {
  const text = value === null || value === undefined || value === "" ? "—" : String(value);
  return (
    <div className="min-w-0 border-b border-[var(--border-soft)] py-3 last:border-b-0">
      <p className="text-xs font-medium text-[var(--text-soft)]">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-[var(--fg)]">{text}</p>
    </div>
  );
}

export default function UserDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const approvalId = searchParams.get("approval_id");
  const [detail, setDetail] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmApproval, setConfirmApproval] = useState(false);
  const [approving, setApproving] = useState(false);
  const [approvalError, setApprovalError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getUserDetail(params.id)
      .then((data) => { if (!cancelled) setDetail(data as UserDetail); })
      .catch((err: unknown) => { if (!cancelled) setError(err instanceof Error ? err.message : "Gagal memuat detail user."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [params.id]);

  const user: Record<string, any> = detail?.user ?? {};
  const address = [user?.desa_name, user?.kecamatan_name, user?.kabupaten_name, user?.provinsi_name].filter(Boolean).join(", ");

  const submitApproval = async () => {
    if (!approvalId) return;
    setApproving(true);
    setApprovalError("");
    try {
      const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
      const response = await fetch(`${api}/system/admin/approve-company/${encodeURIComponent(approvalId)}`, {
        method: "POST",
        credentials: "include",
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Persetujuan gagal diproses.");
      setDetail((current) => current ? { ...current, user: { ...current.user, is_approved: true } } : current);
      setConfirmApproval(false);
    } catch (err) {
      setApprovalError(err instanceof Error ? err.message : "Persetujuan gagal diproses.");
    } finally {
      setApproving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Detail"
        highlight={user?.nama || "User"}
        subtitle="Informasi akun, biodata, wilayah, dan aktivitas pengguna."
        icon={CircleUserRound}
        actions={<ActionButton variant="secondary" size="sm" onClick={() => router.push("/admin/users")}><ArrowLeft size={15} className="mr-1.5" />Kembali</ActionButton>}
      />

      {loading ? (
        <GlassCard className="p-10 text-center text-sm text-[var(--text-soft)]">Memuat detail pengguna…</GlassCard>
      ) : error || !detail ? (
        <EmptyState variant="dashed" title="Detail User Tidak Tersedia" description={error || "Data pengguna tidak ditemukan."} />
      ) : (
        <>
          <GlassCard className="p-5 sm:p-6">
            <div className="mb-3 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><CircleUserRound size={20} /></span>
              <div>
                <h2 className="text-base font-semibold text-[var(--fg)]">Informasi Akun</h2>
                <p className="text-xs text-[var(--text-soft)]">Data dasar dan status akun pengguna</p>
              </div>
            </div>
            <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              <DetailItem label="Nama akun" value={user.nama} />
              <DetailItem label="Nama lengkap" value={user.full_name} />
              <DetailItem label="Email" value={user.email} />
              <DetailItem label="Nomor HP" value={user.phone || user.no_hp} />
              <DetailItem label="Status akun" value={Number(user.status_aktif) === 1 ? "Aktif" : "Nonaktif"} />
              <DetailItem label="Status setup" value={user.status_setup} />
              <DetailItem label="Terdaftar" value={user.created_at ? new Date(user.created_at).toLocaleString("id-ID") : null} />
            </div>
          </GlassCard>

          <GlassCard className="p-5 sm:p-6">
            <div className="mb-3 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><MapPin size={20} /></span>
              <div><h2 className="text-base font-semibold text-[var(--fg)]">Biodata & Wilayah</h2><p className="text-xs text-[var(--text-soft)]">Informasi yang dilengkapi pada profil pengguna</p></div>
            </div>
            <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              <DetailItem label="NIK" value={user.nik} />
              <DetailItem label="NPWP" value={user.npwp} />
              <DetailItem label="Tempat, tanggal lahir" value={[user.tempat_lahir, user.tanggal_lahir].filter(Boolean).join(", ")} />
              <DetailItem label="Provinsi" value={user.provinsi_name} />
              <DetailItem label="Kabupaten / Kota" value={user.kabupaten_name} />
              <DetailItem label="Kecamatan" value={user.kecamatan_name} />
              <DetailItem label="Desa / Kelurahan" value={user.desa_name} />
              <div className="sm:col-span-2"><DetailItem label="Alamat" value={[user.address, address].filter(Boolean).join(" · ")} /></div>
            </div>
          </GlassCard>

          <div className="grid gap-5 lg:grid-cols-2">
            <GlassCard className="p-5 sm:p-6">
              <div className="mb-3 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Building2 size={20} /></span><div><h2 className="text-base font-semibold text-[var(--fg)]">Keterkaitan Usaha</h2><p className="text-xs text-[var(--text-soft)]">Company, tenant, dan unit usaha</p></div></div>
              <div className="grid gap-x-6 sm:grid-cols-2">
                <DetailItem label="Company ID" value={user.company_id} />
                <DetailItem label="Tenant ID" value={user.tenant_id} />
                <DetailItem label="Company" value={detail.company?.company_name} />
                <DetailItem label="Unit usaha" value={detail.units.map((unit) => unit.unit_name).filter(Boolean).join(", ")} />
                <DetailItem label="Alamat Company" value={detail.company?.company_address} />
                <DetailItem label="Tipe Company" value={detail.company?.company_type_kode || detail.company?.company_type} />
              </div>
              {detail.units.length > 0 && (
                <div className="mt-4 border-t border-[var(--border-soft)] pt-3">
                  <h3 className="mb-2 text-sm font-semibold text-[var(--fg)]">Daftar Unit Usaha</h3>
                  <ul className="space-y-2">
                    {detail.units.map((unit) => (
                      <li key={String(unit.unit_uuid)} className="rounded-xl border border-[var(--border-soft)] px-3 py-2">
                        <p className="text-sm font-semibold text-[var(--fg)]">{unit.unit_name || "Unit tanpa nama"}</p>
                        <p className="mt-1 text-xs text-[var(--text-soft)]">{unit.unit_address || "Alamat belum tersedia"}</p>
                        {Array.isArray(unit.bidang_usaha) && unit.bidang_usaha.length > 0 && <p className="mt-1 text-xs text-[var(--text-soft)]">{unit.bidang_usaha.map((sector: Record<string, any>) => sector.sector_name).filter(Boolean).join(", ")}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </GlassCard>
            <GlassCard className="p-5 sm:p-6">
              <div className="mb-3 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><ReceiptText size={20} /></span><div><h2 className="text-base font-semibold text-[var(--fg)]">Pembayaran & Persetujuan</h2><p className="text-xs text-[var(--text-soft)]">Ringkasan pembayaran dan status pengajuan</p></div></div>
              <div className="grid gap-x-6 sm:grid-cols-2">
                <DetailItem label="Deposit" value={user.deposit_amount} />
                <DetailItem label="Sudah membayar" value={user.has_paid ? "Ya" : "Belum"} />
                <DetailItem label="Status persetujuan akun" value={user.is_approved ? "Disetujui" : "Belum disetujui"} />
                <DetailItem label="Approval terakhir" value={detail.approval?.status} />
                <DetailItem label="VA" value={[user.va_bank, user.va_number].filter(Boolean).join(" · ")} />
                <DetailItem label="Transaksi tercatat" value={detail.transactions.length} />
              </div>
              {approvalId && (
                <div className="mt-4 border-t border-[var(--border-soft)] pt-4">
                  {user.is_approved ? (
                    <p className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600"><Check size={16} /> Company sudah disetujui</p>
                  ) : (
                    <ActionButton variant="primary" icon={Check} disabled={!user.has_paid} onClick={() => { setApprovalError(""); setConfirmApproval(true); }}>
                      Setujui Company
                    </ActionButton>
                  )}
                  {!user.has_paid && <p className="mt-2 text-xs text-[var(--text-soft)]">Persetujuan tersedia setelah pembayaran terkonfirmasi.</p>}
                </div>
              )}
            </GlassCard>
          </div>

          <GlassCard className="p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><ReceiptText size={20} /></span>
              <div><h2 className="text-base font-semibold text-[var(--fg)]">Riwayat Transaksi</h2><p className="text-xs text-[var(--text-soft)]">Pembayaran dan transaksi yang tercatat atas akun ini</p></div>
            </div>
            {detail.transactions.length ? (
              <DataTable columns={transactionColumns} data={detail.transactions} getRowKey={(row, index) => String(row.id ?? index)} minWidth={640} emptyText="Belum ada transaksi." />
            ) : <p className="rounded-xl border border-dashed border-[var(--border-soft)] px-4 py-6 text-center text-sm text-[var(--text-soft)]">Belum ada transaksi.</p>}
          </GlassCard>
        </>
      )}
      <BaseModal
        open={confirmApproval}
        onClose={() => !approving && setConfirmApproval(false)}
        title="Setujui Company"
        subtitle="Konfirmasi persetujuan pengajuan company ini."
        icon={<Check size={18} />}
        size="sm"
        role="alertdialog"
        closeOnOverlay={!approving}
        closeOnEsc={!approving}
        footer={(
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <ActionButton variant="outline" disabled={approving} onClick={() => setConfirmApproval(false)} className="w-full sm:w-auto sm:min-w-28">Batal</ActionButton>
            <ActionButton variant="primary" loading={approving} disabled={approving} onClick={submitApproval} className="w-full sm:w-auto sm:min-w-32">{approving ? "Memproses..." : "Ya, Setujui"}</ActionButton>
          </div>
        )}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">Company milik <strong className="text-[var(--fg)]">{user?.nama}</strong> akan ditandai disetujui.</p>
        {approvalError && <p role="alert" className="mt-3 text-sm text-red-600">{approvalError}</p>}
      </BaseModal>
    </div>
  );
}
