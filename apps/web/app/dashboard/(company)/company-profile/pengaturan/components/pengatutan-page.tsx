//===========================================================================================
// apps\web\app\dashboard\(company)\company-profile\pengaturan\components\pengatutan-page.tsx
//===========================================================================================

"use client";

import { useState, useEffect } from "react";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SidePanel from "@/components/ui/common/SidePanel";

import ProfileForm from "./ProfileForm";
import BankForm from "./BankForm";
import DocumentSystemForm from "./DocumentSystemForm";

import {
  Building2Icon,
  CardSimIcon,
  FileTextIcon,
  ShieldCheck,
  LocateFixedIcon,
  File,
  IdCardLanyard,
  FileArchiveIcon,
} from "lucide-react";

export default function PengaturanPage() {
  const [company, setCompany] = useState<any>(null);
  const [loadingCompany, setLoadingCompany] = useState(true);
  const [wilayah, setWilayah] = useState<any>({});

  const [activeView, setActiveView] = useState<
    "profile" | "bank" | "docs" | "status"
  >("profile");

  const [editPanel, setEditPanel] = useState<
    null | "profile" | "bank" | "docs"
  >(null);

  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace("/api", "");

  const loadCompany = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/core/company/me`, {
      credentials: "include",
    });
    const json = await res.json();
    setCompany(json.data);
  };

  // 🔥 useEffect jadi simpel
  useEffect(() => {
    loadCompany().finally(() => setLoadingCompany(false));
  }, []);

useEffect(() => {
  if (!company?.provinsi_id) return;

  const loadNames = async () => {
    const API = process.env.NEXT_PUBLIC_API_URL;

    const [provRes, kabRes, kecRes, desRes] = await Promise.all([
      fetch(`${API}/wilayah/provinsi`).then(r=>r.json()),
      fetch(`${API}/wilayah/kabupaten?provinsi_id=${company.provinsi_id}`).then(r=>r.json()),
      fetch(`${API}/wilayah/kecamatan?kabupaten_id=${company.kabupaten_id}`).then(r=>r.json()),
      fetch(`${API}/wilayah/desa?kecamatan_id=${company.kecamatan_id}`).then(r=>r.json()),
    ]);

    const prov = provRes.data || [];
    const kab  = kabRes.data || [];
    const kec  = kecRes.data || [];
    const des  = desRes.data || [];

    setWilayah({
      provinsi: prov.find((x:any)=>x.id == company.provinsi_id)?.name,
      kabupaten: kab.find((x:any)=>x.id == company.kabupaten_id)?.name,
      kecamatan: kec.find((x:any)=>x.id == company.kecamatan_id)?.name,
      desa: des.find((x:any)=>x.id == company.desa_id)?.name,
    });
  };

  loadNames();
}, [company]);


  
  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Pengaturan Perusahaan"
        subtitle="Company System Control Center"
        icon={<LocateFixedIcon size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= NAV CARDS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div onClick={() => setActiveView("profile")} className="cursor-pointer text-cyan-600 dark:text-cyan-400">
          <SummaryCard icon={Building2Icon} label="Identitas Perusahaan" value="Profile" />
        </div>

        <div onClick={() => setActiveView("bank")} className="cursor-pointer text-emerald-600 dark:text-emerald-400">
          <SummaryCard icon={CardSimIcon} label="Rekening Perusahaan" value="2 Akun Aktif" />
        </div>

        <div onClick={() => setActiveView("docs")} className="cursor-pointer text-teal-600 dark:text-teal-400">
          <SummaryCard icon={FileTextIcon} label="Dokumen & Penomoran" value="Aktif" />
        </div>

        <div onClick={() => setActiveView("status")} className="cursor-pointer text-violet-600 dark:text-violet-400">
          <SummaryCard icon={ShieldCheck} label="Status Data" value="Terverifikasi" />
        </div>
      </div>

      {loadingCompany && (
        <div className="text-center text-gray-500 dark:text-gray-400 py-10 animate-pulse">
          Memuat data perusahaan...
        </div>
      )}

      <GlassCard>

        {/* ================= PROFILE ================= */}
        {activeView === "profile" && (
          <>
            <SectionTitle title="Profil Perusahaan" />

            {!company ? (
              <div className="text-center py-10 space-y-4">
                <p className="text-lg font-semibold text-gray-600 dark:text-gray-300">
                  Data Perusahaan Belum Lengkap
                </p>

                <div className="flex justify-center">
                  <ActionButton
                    icon={File}
                    variant="secondary"
                    className="w-52 justify-center"
                    onClick={() => setEditPanel("profile")}
                  >
                    Edit / Lengkapi Data
                  </ActionButton>
                </div>
              </div>
            ) : (
              <div className="space-y-6">

            {/* WRAPPER */}
            <div className="flex flex-col items-center text-center space-y-8">

              {/* ================= HEADER COMPANY CENTER ================= */}
              <div className="flex flex-col items-center text-center space-y-3">

                {/* LOGO */}
                <div className="w-24 h-24 rounded-xl overflow-hidden border bg-gray-100 dark:bg-white/10">
                  {company.company_logo ? (
                    <img
                      src={`${API_BASE}/uploads/company-logo/${company.company_logo}`}
                      alt="logo"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                      No Logo
                    </div>
                  )}
                </div>
                {/* BENTUK + NAMA */}
                <p className="text-xl font-bold text-gray-800 dark:text-gray-200">
                  {company.company_type_kode} {company.company_name}
                </p>

                {/* TAGLINE */}
                {company.tagline && (
                  <p className="text-sm italic text-gray-500 dark:text-gray-400 max-w-lg">
                    {company.tagline}
                  </p>
                )}

                {/* ALAMAT DETAIL */}
                <p className="text-sm text-gray-600 dark:text-gray-400 max-w-xl">
                  {company.company_address || company.alamat_detail || "-"}
                </p>

                {/* WILAYAH (SAMA POLA BUSINESSIDENTITYPROFILE) */}
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {company.desa_name || "-"} •{" "}
                  {company.kecamatan_name || "-"} •{" "}
                  {company.kabupaten_name || "-"} •{" "}
                  {company.provinsi_name || "-"}
                </p>

                {/* EMAIL + TELP */}
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {company.company_email || company.email || "-"} &nbsp;|&nbsp; {company.no_telp || company.telepon || "-"}
                </p>

              </div>

              {/* ================= BIDANG USAHA + UNIT ================= */}
              <div className="w-full max-w-2xl space-y-6">
                {company.units?.length > 0 ? (
                  Object.entries(
                    company.units.reduce((acc: any, unit: any) => {
                      unit.bidang_usaha?.forEach((b: any) => {
                        const bidang = b.nama?.toUpperCase() || "LAINNYA";
                        if (!acc[bidang]) acc[bidang] = [];
                        acc[bidang].push(unit);
                      });
                      return acc;
                    }, {})
                  ).map(([bidang, units]: any) => (
                    <div key={bidang} className="space-y-3">

                      {/* NAMA BIDANG USAHA */}
                      <p className="font-bold text-teal-700 dark:text-teal-300 text-sm tracking-wide">
                        {bidang}
                      </p>

                      {/* DAFTAR UNIT */}
                      <div className="space-y-3">
                        {units.map((u: any) => (
                          <div key={u.unit_uuid} className="border rounded-lg p-3 bg-white/50 dark:bg-white/5">
                            <p className="font-semibold text-gray-800 dark:text-gray-200">
                              {u.unit_name}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Alamat : {u.unit_address || "-"}
                            </p>
                          </div>
                        ))}
                      </div>

                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Belum ada unit usaha.
                  </p>
                )}
              </div>
            </div>
                <div className="pt-6 flex justify-center">
                  <ActionButton
                    icon={File}
                    variant="secondary"
                    className="w-48 justify-center"
                    onClick={() => setEditPanel("profile")}
                  >
                    Edit Data
                  </ActionButton>
                </div>

              </div>
            )}
          </>
        )}

        {/* ================= BANK ================= */}
        {activeView === "bank" && (
          <>
            <SectionTitle title="Akun Rekening Perusahaan" />

            {!company?.bank_accounts || company.bank_accounts.length === 0 ? (
              <div className="text-center py-10 space-y-4">
                <p className="text-lg font-semibold text-gray-600 dark:text-gray-300">
                  Rekening Perusahaan Belum Ditambahkan
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Tambahkan rekening untuk keperluan transaksi & pembayaran.
                </p>

                <div className="flex justify-center">
                  <ActionButton
                    icon={IdCardLanyard}
                    variant="secondary"
                    className="w-52 justify-center"
                    onClick={() => setEditPanel("bank")}
                  >
                    Tambah Rekening
                  </ActionButton>
                </div>
              </div>
            ) : (
              <>
                {company.bank_accounts.map((b: any) => (
                  <KeyValueRow
                    key={b.id}
                    label={b.bank_name}
                    value={`${b.account_number} - ${b.account_name}`}
                  />
                ))}

                <div className="pt-6 flex justify-center">
                  <ActionButton
                    icon={IdCardLanyard}
                    variant="secondary"
                    className="w-48 justify-center"
                    onClick={() => setEditPanel("bank")}
                  >
                    Kelola Rekening
                  </ActionButton>
                </div>
              </>
            )}
          </>
        )}

        {/* ================= DOCS ================= */}
        {activeView === "docs" && (
          <>
            <SectionTitle title="Dokumen & Sistem Penomoran" />

            {!company?.document_settings ? (
              <div className="text-center py-10 space-y-4">
                <p className="text-lg font-semibold text-gray-600 dark:text-gray-300">
                  Format Dokumen Belum Diatur
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Atur penomoran invoice dan template perusahaan.
                </p>

                <div className="flex justify-center">
                  <ActionButton
                    icon={FileArchiveIcon}
                    variant="secondary"
                    className="w-52 justify-center"
                    onClick={() => setEditPanel("docs")}
                  >
                    Atur Dokumen
                  </ActionButton>
                </div>
              </div>
            ) : (
              <>
                <KeyValueRow label="Format Invoice" value={company.document_settings.invoice_format || "-"} />
                <KeyValueRow label="Template Aktif" value={`${company.document_settings.templates_count || 0} Template`} />

                <div className="pt-6 flex justify-center">
                  <ActionButton
                    icon={FileArchiveIcon}
                    variant="secondary"
                    className="w-48 justify-center"
                    onClick={() => setEditPanel("docs")}
                  >
                    Edit Pengaturan
                  </ActionButton>
                </div>
              </>
            )}
          </>
        )}

        {/* ================= STATUS ================= */}
        {activeView === "status" && (
          <>
            <SectionTitle title="Status & Validasi Sistem" />

            {!company ? (
              <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                Data perusahaan belum tersedia.
              </div>
            ) : (
              <>
                <KeyValueRow label="Profil Perusahaan" value={company.company_name ? "Lengkap" : "Belum Lengkap"} highlight />
                <KeyValueRow label="Legalitas" value={company.legalitas_status || "Belum Upload"} highlight />
                <KeyValueRow label="Pajak" value={company.tax_status || "Belum Verifikasi"} highlight />
              </>
            )}
          </>
        )}

      </GlassCard>


      <SidePanel
        open={editPanel !== null}
        onClose={() => setEditPanel(null)}
        title={
          editPanel === "profile"
            ? "Edit Profil Perusahaan"
            : editPanel === "bank"
            ? "Kelola Rekening Bank"
            : "Dokumen & Penomoran"
        }
      >
        {editPanel === "profile" && company && (
          <ProfileForm
            company={company}
            bidangList={
              company?.units
                ?.flatMap((u: any) => u.bidang_usaha || [])
                ?.reduce((acc: any[], b: any) => {
                  if (!acc.find((x) => x.id === b.id)) acc.push(b);
                  return acc;
                }, []) || []
            }
            activeBidang={
              company?.units?.flatMap((u: any) =>
                u.bidang_usaha?.map((b: any) => b.id)
              ) || []
            }
          />
        )}

        {editPanel === "bank" && <BankForm />}
        {editPanel === "docs" && <DocumentSystemForm />}
      </SidePanel>

    </div>
  );
}
