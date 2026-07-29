//======================================================================
// D:\aruna\apps\web\app\dashboard\keuangan\pengaturan-keuangan\page.tsx
//======================================================================

"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/common/PageHeader";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";

import {
  Wallet,
  ArrowDownCircle,
  ArrowUpCircle,
  CreditCard,
  Coins,
  ShieldCheck,
  Settings2Icon,
} from "lucide-react";

export default function PengaturanKeuanganPage() {
  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  const [lastUpdate, setLastUpdate] = useState<{
    [key: string]: string;
  }>({});

  const [companyId, setCompanyId] = useState<string | null>(null);

  // ================= LOAD PROFILE =================
  useEffect(() => {
    const loadProfile = async () => {
      const res = await fetch(`${API}/auth/user/me`, {
        credentials: "include",
      });

      if (!res.ok) return;

      const profile = await res.json();

      const id =
        profile?.user?.company?.id ??
        profile?.user?.company_id ??
        null;

      setCompanyId(id);
    };

    loadProfile();
  }, []);

  // ================= AKUN KAS =================
  useEffect(() => {
    if (!companyId) return;

    const loadAkunKas = async () => {
      const res = await fetch(
        `${API}/keuangan/pengaturan/akun-kas`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        akunKas: data?.updated_at ?? data?.created_at,
      }));
    };

    loadAkunKas();
  }, [companyId]);

  // ================= KATEGORI PEMASUKAN =================
  useEffect(() => {
    if (!companyId) return;

    const loadPemasukan = async () => {
      const res = await fetch(
        `${API}/keuangan/pengaturan/kategori-pemasukan`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        pemasukan: data?.updated_at ?? data?.created_at,
      }));
    };

    loadPemasukan();
  }, [companyId]);

  // ================= KATEGORI PENGELUARAN =================
  useEffect(() => {
    if (!companyId) return;

    const loadPengeluaran = async () => {
      const res = await fetch(
        `${API}/keuangan/pengaturan/kategori-pengeluaran`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        pengeluaran: data?.updated_at ?? data?.created_at,
      }));
    };

    loadPengeluaran();
  }, [companyId]);

  // ================= METODE PEMBAYARAN =================
  useEffect(() => {
    if (!companyId) return;

    const loadMetode = async () => {
      const res = await fetch(
        `${API}/keuangan/pengaturan/metode-pembayaran`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        metode: data?.updated_at ?? data?.created_at,
      }));
    };

    loadMetode();
  }, [companyId]);

  // ================= SALDO AWAL =================
  useEffect(() => {
    if (!companyId) return;

    const loadSaldoAwal = async () => {
      const res = await fetch(
        `${API}/keuangan/pengaturan/saldo-awal`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        saldoAwal: data?.updated_at ?? data?.created_at,
      }));
    };

    loadSaldoAwal();
  }, [companyId]);

  // ================= LIMIT APPROVAL =================
  useEffect(() => {
    if (!companyId) return;

    const loadLimitApproval = async () => {
      const res = await fetch(
        `${API}/keuangan/pengaturan/limit-approval`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        limitApproval: data?.updated_at ?? data?.created_at,
      }));
    };

    loadLimitApproval();
  }, [companyId]);

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Pengaturan Keuangan"
        subtitle="Struktur akun, kategori, saldo awal, dan kontrol keuangan"
        icon={<Settings2Icon size={24} />}
        className="mt-8"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <InteractiveCard
          title="Akun Kas / Rekening"
          description={
            <>
              Daftar akun kas & rekening transaksi
              <div className="text-xs text-muted-foreground mt-2">
                {lastUpdate.akunKas ? (
                  <>Terakhir diperbarui: {new Date(lastUpdate.akunKas).toLocaleString("id-ID")}</>
                ) : (
                  <>Belum pernah dikonfigurasi</>
                )}
              </div>
            </>
          }
          icon={<Wallet size={20} />}
          href="/dashboard/keuangan/pengaturan/akun-kas"
        />

        <InteractiveCard
          title="Kategori Pemasukan"
          description={
            <>
              Jenis pemasukan kas masuk
              <div className="text-xs text-muted-foreground mt-2">
                {lastUpdate.pemasukan ? (
                  <>Terakhir diperbarui: {new Date(lastUpdate.pemasukan).toLocaleString("id-ID")}</>
                ) : (
                  <>Belum pernah dikonfigurasi</>
                )}
              </div>
            </>
          }
          icon={<ArrowDownCircle size={20} />}
          href="/dashboard/keuangan/pengaturan/kategori-pemasukan"
        />

        <InteractiveCard
          title="Kategori Pengeluaran"
          description={
            <>
              Jenis pengeluaran kas keluar
              <div className="text-xs text-muted-foreground mt-2">
                {lastUpdate.pengeluaran ? (
                  <>Terakhir diperbarui: {new Date(lastUpdate.pengeluaran).toLocaleString("id-ID")}</>
                ) : (
                  <>Belum pernah dikonfigurasi</>
                )}
              </div>
            </>
          }
          icon={<ArrowUpCircle size={20} />}
          href="/dashboard/keuangan/pengaturan/kategori-pengeluaran"
        />

        <InteractiveCard
          title="Metode Pembayaran"
          description={
            <>
              Kas, transfer, QRIS, cek, giro, dll
              <div className="text-xs text-muted-foreground mt-2">
                {lastUpdate.metode ? (
                  <>Terakhir diperbarui: {new Date(lastUpdate.metode).toLocaleString("id-ID")}</>
                ) : (
                  <>Belum pernah dikonfigurasi</>
                )}
              </div>
            </>
          }
          icon={<CreditCard size={20} />}
          href="/dashboard/keuangan/pengaturan/metode-pembayaran"
        />

        <InteractiveCard
          title="Saldo Awal Akun"
          description={
            <>
              Saldo awal saat sistem mulai digunakan
              <div className="text-xs text-muted-foreground mt-2">
                {lastUpdate.saldoAwal ? (
                  <>Terakhir diperbarui: {new Date(lastUpdate.saldoAwal).toLocaleString("id-ID")}</>
                ) : (
                  <>Belum pernah dikonfigurasi</>
                )}
              </div>
            </>
          }
          icon={<Coins size={20} />}
          href="/dashboard/keuangan/pengaturan/saldo-awal"
        />

        <InteractiveCard
          title="Limit Approval"
          description={
            <>
              Batas nominal wajib persetujuan
              <div className="text-xs text-muted-foreground mt-2">
                {lastUpdate.limitApproval ? (
                  <>Terakhir diperbarui: {new Date(lastUpdate.limitApproval).toLocaleString("id-ID")}</>
                ) : (
                  <>Belum pernah dikonfigurasi</>
                )}
              </div>
            </>
          }
          icon={<ShieldCheck size={20} />}
          href="/dashboard/keuangan/pengaturan/limit-approval"
        />
      </div>
    </div>
  );
}
