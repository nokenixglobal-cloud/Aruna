//=======================================================
// D:\aruna\apps\web\app\admin\settings\branding\page.tsx
//=======================================================

"use client";

import { useEffect, useState } from "react";
import AdminGuard from "../../adminGuard";
import PageHeader from "@/components/ui/common/PageHeader";
import { Palette } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import EmptyState from "@/components/ui/common/EmptyState";

interface BrandingData {
  id?: number;
  system_name: string;
  logo_url?: string;
  primary_color: string;
  secondary_color: string;
}

export default function BrandingSettingsPage() {
  const [branding, setBranding] = useState<BrandingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const loadBranding = async () => {
    setLoading(true);
    try {
      const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
      const res = await fetch(`${API}/admin/settings/branding`, { credentials: "include" });
      const json = await res.json();
      if (json.data) setBranding(json.data);
    } catch (e) {
      setBranding(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBranding();
  }, []);

  return (
    <AdminGuard>
      <div className="space-y-8">
        <PageHeader
          title="Branding Sistem"
          subtitle="Ubah logo dan warna utama untuk tampilan dashboard Aruna"
          icon={<Palette className="w-10 h-10 text-teal-400" />}
        />

        {loading && <p className="text-gray-400">Memuat data...</p>}

        {!loading && !branding && (
          <EmptyState
            title="Belum Ada Branding"
            description="Tambahkan konfigurasi branding pertama Anda."
          />
        )}

        {!loading && branding && (
          <div className="bg-white/10 border border-white/20 backdrop-blur rounded-2xl p-6 space-y-6">
            <TextInput
              label="Nama Sistem"
              defaultValue={branding.system_name}
              placeholder="Aruna Dashboard"
            />

            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <label className="block mb-2 font-medium">Logo Sistem</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                  className="text-sm text-gray-300"
                />
                {branding.logo_url && (
                  <img
                    src={branding.logo_url}
                    className="w-24 mt-3 rounded-xl border border-white/20 object-contain"
                  />
                )}
              </div>

              <div className="flex-1 space-y-4">
                <div>
                  <label className="block mb-1 font-medium">Warna Utama</label>
                  <input
                    type="color"
                    defaultValue={branding.primary_color}
                    className="h-12 w-full rounded-xl border border-white/20 bg-transparent cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Warna Sekunder</label>
                  <input
                    type="color"
                    defaultValue={branding.secondary_color}
                    className="h-12 w-full rounded-xl border border-white/20 bg-transparent cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="pt-6">
              <ActionButton>Simpan Perubahan</ActionButton>
            </div>
          </div>
        )}
      </div>
    </AdminGuard>
  );
}
