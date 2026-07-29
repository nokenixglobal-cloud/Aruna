//=================================================================
// D:\aruna\apps\web\app\dashboard\assets\pengaturan\page.tsx
//=================================================================

"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/common/PageHeader";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";

import {
  Package,
  MapPin,
  ClipboardCheck,
  Tag,
  Users,
  Settings2Icon,
} from "lucide-react";

export default function PengaturanAssetPage() {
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

  // ================= KATEGORI ASET =================
  useEffect(() => {
    if (!companyId) return;

    const loadKategori = async () => {
      const res = await fetch(
        `${API}/assets/pengaturan/kategori`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        kategori: data?.updated_at ?? data?.created_at,
      }));
    };

    loadKategori();
  }, [companyId]);

  // ================= KONDISI ASET =================
  useEffect(() => {
    if (!companyId) return;

    const loadKondisi = async () => {
      const res = await fetch(
        `${API}/assets/pengaturan/kondisi`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        kondisi: data?.updated_at ?? data?.created_at,
      }));
    };

    loadKondisi();
  }, [companyId]);

  // ================= LOKASI ASET =================
  useEffect(() => {
    if (!companyId) return;

    const loadLokasi = async () => {
      const res = await fetch(
        `${API}/assets/pengaturan/lokasi`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        lokasi: data?.updated_at ?? data?.created_at,
      }));
    };

    loadLokasi();
  }, [companyId]);

  // ================= STATUS ASET =================
  useEffect(() => {
    if (!companyId) return;

    const loadStatus = async () => {
      const res = await fetch(
        `${API}/assets/pengaturan/status`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        status: data?.updated_at ?? data?.created_at,
      }));
    };

    loadStatus();
  }, [companyId]);

  // ================= PIC ASET =================
  useEffect(() => {
    if (!companyId) return;

    const loadPic = async () => {
      const res = await fetch(
        `${API}/assets/pengaturan/pic`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const data = await res.json();

      setLastUpdate((prev) => ({
        ...prev,
        pic: data?.updated_at ?? data?.created_at,
      }));
    };

    loadPic();
  }, [companyId]);

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Pengaturan Asset"
        subtitle="Konfigurasi kategori, kondisi, lokasi, dan pengelolaan aset"
        icon={<Settings2Icon size={24} />}
        className="mt-8"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

        <InteractiveCard
          title="Kategori Asset"
          description={
            <>
              Klasifikasi jenis aset perusahaan
              <div className="text-xs text-muted-foreground mt-2">
                {lastUpdate.kategori ? (
                  <>Terakhir diperbarui: {new Date(lastUpdate.kategori).toLocaleString("id-ID")}</>
                ) : (
                  <>Belum pernah dikonfigurasi</>
                )}
              </div>
            </>
          }
          icon={<Tag size={20} />}
          href="/dashboard/assets/pengaturan/kategori-aset"
        />

        <InteractiveCard
          title="Kondisi Asset"
          description={
            <>
              Status kondisi fisik aset
              <div className="text-xs text-muted-foreground mt-2">
                {lastUpdate.kondisi ? (
                  <>Terakhir diperbarui: {new Date(lastUpdate.kondisi).toLocaleString("id-ID")}</>
                ) : (
                  <>Belum pernah dikonfigurasi</>
                )}
              </div>
            </>
          }
          icon={<ClipboardCheck size={20} />}
          href="/dashboard/assets/pengaturan/kondisi-aset"
        />

        <InteractiveCard
          title="Lokasi Asset"
          description={
            <>
              Lokasi penyimpanan atau penempatan aset
              <div className="text-xs text-muted-foreground mt-2">
                {lastUpdate.lokasi ? (
                  <>Terakhir diperbarui: {new Date(lastUpdate.lokasi).toLocaleString("id-ID")}</>
                ) : (
                  <>Belum pernah dikonfigurasi</>
                )}
              </div>
            </>
          }
          icon={<MapPin size={20} />}
          href="/dashboard/assets/pengaturan/lokasi-aset"
        />

        <InteractiveCard
          title="Status Asset"
          description={
            <>
              Status penggunaan aset
              <div className="text-xs text-muted-foreground mt-2">
                {lastUpdate.status ? (
                  <>Terakhir diperbarui: {new Date(lastUpdate.status).toLocaleString("id-ID")}</>
                ) : (
                  <>Belum pernah dikonfigurasi</>
                )}
              </div>
            </>
          }
          icon={<Package size={20} />}
          href="/dashboard/assets/pengaturan/status-aset"
        />

        <InteractiveCard
          title="PIC Asset"
          description={
            <>
              Penanggung jawab aset
              <div className="text-xs text-muted-foreground mt-2">
                {lastUpdate.pic ? (
                  <>Terakhir diperbarui: {new Date(lastUpdate.pic).toLocaleString("id-ID")}</>
                ) : (
                  <>Belum pernah dikonfigurasi</>
                )}
              </div>
            </>
          }
          icon={<Users size={20} />}
          href="/dashboard/assets/pengaturan/pic"
        />

      </div>
    </div>
  );
}