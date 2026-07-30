//====================================================================
// apps\web\app\dashboard\(company)\company-profile\unit-usaha\page.tsx
//====================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SmartImage from "@/components/ui/common/SmartImage";
import StatusPill from "@/components/ui/common/StatusPill";
import IconAction from "@/components/ui/buttons/IconAction";

import { Layers3, Plus, Search } from "lucide-react";

export default function UnitUsahaPage() {
  const router = useRouter();

  const [units, setUnits] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace("/api", "");

  const isComplete = (u: any) => {
    return !!(
      u.unit_name &&
      u.unit_address &&
      u.tagline &&
      u.unit_logo &&
      u.jam_buka &&
      u.jam_tutup &&
      u.provinsi_id &&
      u.kabupaten_id &&
      u.kecamatan_id &&
      u.desa_id
    );
  };

  const loadData = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/core/company/me`,
        { credentials: "include" }
      );

      const json = await res.json();
      const data = json?.data?.units || [];

      const mapped = data.map((u: any) => ({
        ...u,
        logo_url: u.unit_logo || "",
      }));

      setUnits(mapped);
      setFiltered(mapped);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const f = units.filter((u) =>
      u.unit_name?.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(f);
  }, [search, units]);

  // FIELD
  const Field = ({
    label,
    value,
    bold = false,
  }: {
    label: string;
    value?: string | null;
    bold?: boolean;
  }) => {
    const empty = !value || value === "";

    return (
      <div className="flex gap-2 text-sm">
        <div className="w-36 text-gray-500">{label}</div>
        <div
          className={`flex-1 ${
            empty
              ? "text-red-400 italic"
              : bold
              ? "font-semibold text-gray-800"
              : "text-gray-700"
          }`}
        >
          {empty ? "- (belum diisi)" : value}
        </div>
      </div>
    );
  };

  return (
    <div className="px-3 pb-24 space-y-6">

      <PageHeader
        title="Unit Usaha"
        subtitle="Control Center Bisnis & Operasional"
        icon={<Layers3 size={24} />}
        gradient
        className="mt-3"
      />

      {/* FILTER */}
      <div className="flex flex-col md:flex-row gap-4 justify-between">
        <div className="w-full md:w-80">
          <TextInput
            placeholder="Cari unit usaha..."
            value={search}
            onChange={(v: any) => setSearch(v)}
            icon={<Search size={16} />}
          />
        </div>

        <ActionButton
          icon={Plus}
          className="w-52 justify-center"
          onClick={() =>
            router.push("/dashboard/company-profile/unit-usaha/create")
          }
        >
          Tambah Unit
        </ActionButton>
      </div>

      {/* LIST */}
      {loading ? (
        <div className="text-center py-10 animate-pulse">
          Memuat data...
        </div>
      ) : (
        <div className="space-y-6">

          {filtered.map((u: any, index: number) => {
            const complete = isComplete(u);

              return (
                <GlassCard
                  key={`${u.unit_uuid}-${index}`}
                  className="p-5 space-y-5"
                >

                {/* HEADER */}
                <div className="flex gap-4 items-center">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100">
                    <SmartImage
                      src={u.logo_url || "/placeholder.png"}
                      alt={u.unit_name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1">
                    <p className="text-lg font-semibold">{u.unit_name}</p>

                    <div className="flex gap-2 mt-1">
                      <StatusPill
                        status={u.is_active ? "active" : "inactive"}
                        label={u.is_active ? "Aktif" : "Nonaktif"}
                      />
                      <StatusPill
                        status={complete ? "success" : "warning"}
                        label={complete ? "Lengkap" : "Belum"}
                      />
                    </div>
                  </div>
                </div>

                {/* GRID 3 KOLOM */}
                <div className="grid md:grid-cols-3 gap-6">

                  {/* IDENTITAS */}
                  <div>
                    <SectionTitle title="Identitas" />
                    <Field label="Nama Unit" value={u.unit_name} bold />
                    <Field label="Tagline" value={u.tagline} />
                    <Field label="Bidang" value={u.bidang_usaha?.[0]?.sector_name} />
                  </div>

                  {/* KONTAK */}
                  <div>
                    <SectionTitle title="Kontak" />
                    <Field label="No. HP" value={u.telepon} />
                    <Field label="Email" value={u.email} />
                    <Field label="Instagram" value={u.instagram} />
                    <Field label="Facebook" value={u.facebook} />
                    <Field label="TikTok" value={u.tiktok} />
                  </div>

                  {/* LOKASI */}
                  <div>
                    <SectionTitle title="Lokasi" />
                    <Field label="Alamat" value={u.unit_address} />
                    <Field
                      label="Wilayah"
                      value={[
                        u.desa_name,
                        u.kecamatan_name,
                        u.kabupaten_name,
                        u.provinsi_name,
                      ].filter(Boolean).join(", ")}
                    />
                  </div>

                  {/* OPERASIONAL */}
                  <div>
                    <SectionTitle title="Operasional" />
                    <Field
                      label="Jam"
                      value={
                        u.jam_buka || u.jam_tutup
                          ? `${u.jam_buka || "--"} - ${u.jam_tutup || "--"}`
                          : null
                      }
                    />
                  </div>

{/* KEUANGAN + METODE PEMBAYARAN */}
<div className="md:col-span-2 grid md:grid-cols-2 gap-6">

  {/* KEUANGAN */}
  <div>
    <SectionTitle title="Keuangan" />

    <div className="space-y-2 mt-2">
      {u.bank_accounts?.length ? (
        u.bank_accounts.map((item: any, idx: number) => (
          <div
            key={idx}
            className="text-sm text-gray-700 border-b border-white/10 pb-1"
          >
            {item.accountName} | {item.accountCode || "-"} |{" "}
            {item.accountHolderName || "-"}
          </div>
        ))
      ) : (
        <div className="text-sm text-red-400 italic">
          - Belum ada rekening
        </div>
      )}
    </div>
  </div>

  {/* METODE PEMBAYARAN */}
  <div>
    <SectionTitle title="Metode Pembayaran" />

    <div className="space-y-2 mt-2">
      {u.payment_methods?.length ? (
        u.payment_methods.map((item: any, idx: number) => (
          <div
            key={idx}
            className="text-sm text-gray-700 border-b border-white/10 pb-1"
          >
            {item.name}
          </div>
        ))
      ) : (
        <div className="text-sm text-red-400 italic">
          - Belum ada metode pembayaran
        </div>
      )}
    </div>
  </div>

</div>

                </div>

                {/* ACTION */}
                <div className="flex justify-end gap-2 pt-2">
                  <IconAction variant="view" />
                    <IconAction
                      variant="edit"
                      onClick={() => {
                        const selectedId = u.unit_uuid;
                        router.push(
                          `/dashboard/company-profile/unit-usaha/edit/${selectedId}`
                        );
                      }}
                    />
                  <IconAction variant="delete" />
                </div>

              </GlassCard>
            );
          })}

        </div>
      )}
    </div>
  );
}