//================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\pengaturan\page.tsx
//================================================================

"use client";

import {
  Settings2,
  Users,
  Wallet,
  Scale,
  Calendar,
  Percent,
} from "lucide-react";

import { useState, useEffect } from "react";
import PageHeader from "@/components/ui/common/PageHeader";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";

export default function PengaturanAnggotaSHUPage() {
  const [lastUpdate, setLastUpdate] = useState<{
    [key: string]: string;
  }>({});
  
  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  const [companyId, setCompanyId] = useState<string | null>(null);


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

  useEffect(() => {
    if (!companyId) return;

    const loadApproval = async () => {
      const res = await fetch(
        `${API}/company/${companyId}/approval-config`,
        {
          credentials: "include",
        }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        approval: data?.updatedAt ?? data?.updated_at,
      }));
    };

    loadApproval();
  }, [companyId]);

  useEffect(() => {
    if (!companyId) return;

    const loadSimpanan = async () => {
      const res = await fetch(
        `${API}/koperasi/pengaturan-simpanan`,
        {
          credentials: "include",
        }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        simpanan: data?.updated_at ?? data?.created_at,
      }));
    };

    loadSimpanan();
  }, [companyId]);


  useEffect(() => {
    if (!companyId) return;

    const loadShu = async () => {
      const res = await fetch(
        `${API}/koperasi/pengaturan-shu`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        shu: data?.updated_at ?? data?.created_at,
      }));
    };

    loadShu();
  }, [companyId]);


  useEffect(() => {
    if (!companyId) return;

    const loadKeanggotaan = async () => {
      const res = await fetch(
        `${API}/koperasi/pengaturan-anggota`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        keanggotaan: data?.updated_at ?? data?.updatedAt,
      }));
    };

    loadKeanggotaan();
  }, [companyId]);

  useEffect(() => {
    if (!companyId) return;

    const loadLainnya = async () => {
      const res = await fetch(
        `${API}/koperasi/pengaturan-lainnya`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        lainnya: data?.updated_at ?? data?.updatedAt,
      }));
    };

    loadLainnya();
  }, [companyId]);


useEffect(() => {
  if (!companyId) return;

  const loadTahunBuku = async () => {
    const res = await fetch(
      `${API}/koperasi/pengaturan-tahun-buku`,
      { credentials: "include" }
    );

    if (!res.ok) return;

    const data = await res.json();

    setLastUpdate((prev) => ({
      ...prev,
      tahunBuku: data?.updated_at ?? data?.updatedAt,
    }));
  };

  loadTahunBuku();
}, [companyId]);

  
  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Pengaturan Anggota & SHU"
        subtitle="Aturan, formula, dan kebijakan koperasi"
        icon={<Settings2 size={24} />}
        className="mt-8"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <InteractiveCard
          title="Keanggotaan"
          description={
            <>
              Status, hak, dan kewajiban anggota
              <div className="text-xs text-muted-foreground mt-2">
                {lastUpdate.keanggotaan ? (
                  <>
                    Terakhir diperbarui:{" "}
                    {new Date(lastUpdate.keanggotaan).toLocaleString("id-ID")}
                  </>
                ) : (
                  <>Belum pernah dikonfigurasi</>
                )}
              </div>
            </>
          }
          icon={<Users size={20} />}
          href="/dashboard/anggota-shu/pengaturan/keanggotaan"
        />

        <InteractiveCard
          title="Simpanan"
          description={
            <>
              Aturan simpanan pokok, wajib, sukarela dan bunga
              <div className="text-xs text-muted-foreground mt-2">
                {lastUpdate.simpanan ? (
                  <>
                    Terakhir diperbarui:{" "}
                    {new Date(lastUpdate.simpanan).toLocaleString("id-ID")}
                  </>
                ) : (
                  <>Belum pernah dikonfigurasi</>
                )}
              </div>
            </>
          }
          icon={<Wallet size={20} />}
          href="/dashboard/anggota-shu/pengaturan/simpanan"
        />

        <InteractiveCard
          title="SHU"
          description={
            <>
              Formula dan distribusi SHU
              <div className="text-xs text-muted-foreground mt-2">
                {lastUpdate.shu ? (
                  <>
                    Terakhir diperbarui:{" "}
                    {new Date(lastUpdate.shu).toLocaleString("id-ID")}
                  </>
                ) : (
                  <>Belum pernah dikonfigurasi</>
                )}
              </div>
            </>
          }
          icon={<Scale size={20} />}
          href="/dashboard/anggota-shu/pengaturan/shu"
        />

<InteractiveCard
  title="Tahun Buku"
  description={
    <>
      Periode akuntansi koperasi
      <div className="text-xs text-muted-foreground mt-2">
        {lastUpdate.tahunBuku ? (
          <>
            Terakhir diperbarui:{" "}
            {new Date(lastUpdate.tahunBuku).toLocaleString("id-ID")}
          </>
        ) : (
          <>Belum pernah dikonfigurasi</>
        )}
      </div>
    </>
  }
  icon={<Calendar size={20} />}
  href="/dashboard/anggota-shu/pengaturan/tahun-buku"
/>

        <InteractiveCard
          title="Approval"
          description={
            <>
              Ketentuan khusus koperasi
              <div className="text-xs text-muted-foreground mt-2">
                {lastUpdate.approval ? (
                  <>
                    Terakhir diperbarui:{" "}
                    {new Date(lastUpdate.approval).toLocaleString("id-ID")}
                  </>
                ) : (
                  <>Belum pernah dikonfigurasi</>
                )}
              </div>
            </>
          }
          icon={<Settings2 size={20} />}
          href="/dashboard/anggota-shu/pengaturan/approval"
        />

<InteractiveCard
  title="Pengaturan Lainnya"
  description={
    <>
      Aturan operasional & keamanan SHU
      <div className="text-xs text-muted-foreground mt-2">
        {lastUpdate.lainnya ? (
          <>
            Terakhir diperbarui:{" "}
            {new Date(lastUpdate.lainnya).toLocaleString("id-ID")}
          </>
        ) : (
          <>Belum pernah dikonfigurasi</>
        )}
      </div>
    </>
  }
  icon={<Settings2 size={20} />}
  href="/dashboard/anggota-shu/pengaturan/aturan-lain"
/>
       
      </div>

    </div>
  );
}
