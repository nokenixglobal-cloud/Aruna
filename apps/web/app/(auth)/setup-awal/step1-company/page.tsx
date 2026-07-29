//==============================================================================
// D:\aruna\apps\web\app\(public)\(onboarding)\setup-awal\step1-company\page.tsx
//==============================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import IconAction from "@/components/ui/buttons/IconAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

/* ================= FORMAT NPWP ================= */
const formatNpwp = (value: string) => {
  const v = value.replace(/\D/g, "").slice(0, 15);

  const p1 = v.slice(0, 2);
  const p2 = v.slice(2, 5);
  const p3 = v.slice(5, 8);
  const p4 = v.slice(8, 9);
  const p5 = v.slice(9, 12);
  const p6 = v.slice(12, 15);

  let result = p1;
  if (p2) result += "." + p2;
  if (p3) result += "." + p3;
  if (p4) result += "." + p4;
  if (p5) result += "-" + p5;
  if (p6) result += "." + p6;

  return result;
};

export default function Step1CompanyPage() {
  const router = useRouter();

  // ================= LOGIN CHECK =================
  useEffect(() => {
    fetch(`${API_URL}/auth/check`, { credentials: "include" })
      .then((res) => {
        if (res.status === 401) router.replace("/login");
      })
      .catch(() => router.replace("/login"));
  }, [router]);

  // ================= RESET SETUP JIKA MASUK STEP 1 =================
  useEffect(() => {
    localStorage.removeItem("onboarding_setup");
  }, []);

  // ================= STATE =================
  const [companyTypes, setCompanyTypes] = useState<any[]>([]);
  const [companyName, setCompanyName] = useState("");
  const [companyType, setCompanyType] = useState("");
  const [address, setAddress] = useState("");
  const [npwp, setNpwp] = useState("");
  const [nib, setNib] = useState("");

  // ================= LOAD MASTER =================
  useEffect(() => {
    fetch(`${API_URL}/settings/company-types`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((res) => {
        if (Array.isArray(res)) setCompanyTypes(res);
        else if (Array.isArray(res?.data)) setCompanyTypes(res.data);
      });
  }, []);

  // ================= VALIDATION =================
  const isNibValid = /^\d{13}$/.test(nib);
  const isNpwpValid = /^\d{15}$/.test(npwp);

  const isValid =
    companyName &&
    companyType &&
    address &&
    isNpwpValid &&
    isNibValid;

  // ================= ACTION =================
  const handleNext = () => {
    const payload = {
      companyName,
      companyType,
      address,
      npwp,
      nib,
    };

    const prev = JSON.parse(
      localStorage.getItem("onboarding_setup") || "{}"
    );

    localStorage.setItem(
      "onboarding_setup",
      JSON.stringify({
        ...prev,
        step1_company: payload,
      })
    );

    router.push("/setup-awal/step2-bidang-usaha");
  };

  // ================= LOAD SAVED (JIKA BALIK STEP) =================
  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem("onboarding_setup") || "{}"
    );

    if (saved.step1_company) {
      setCompanyName(saved.step1_company.companyName || "");
      setCompanyType(saved.step1_company.companyType || "");
      setAddress(saved.step1_company.address || "");
      setNpwp(saved.step1_company.npwp || "");
      setNib(saved.step1_company.nib || "");
    }
  }, []);

  // ================= UI =================
  return (
    <GlassCard className="w-full max-w-3xl mx-auto p-10 rounded-3xl shadow-2xl min-h-[600px] flex flex-col">

      <div className="absolute top-6 right-6">
        <IconAction
          variant="cancel"
          onClick={() => router.push("/tenant/tenant-select")}
        />
      </div>

      <PageHeader
        title="Setup Awal Perusahaan"
        subtitle="Lengkapi identitas utama perusahaan Anda"
        centered
        className="mb-8"
      />

      <div className="flex-1 space-y-4">

        <TextInput
          label="Nama Perusahaan"
          value={companyName}
          onChange={(val) => setCompanyName(String(val))}
          placeholder="PT. Contoh Bisnis Indonesia"
        />

        <SelectDropdown
          label="Bentuk Badan Usaha"
          placeholder="Pilih Bentuk Badan Usaha"
          value={companyType}
          onChange={(value) => setCompanyType(value as string)}
          options={companyTypes.map((c) => ({
            label: c.nama,
            value: c.kode,
          }))}
        />

        <div className="p-4 rounded-2xl bg-[var(--brand-primary-soft)] border border-[var(--brand-primary)] text-sm">
          💡 <strong>Catatan:</strong> Data perusahaan akan digunakan
          untuk invoice, dokumen sistem, dan identitas dashboard premium Anda.
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <TextInput
            label="NPWP"
            value={formatNpwp(npwp)}
            onChange={(val) =>
              setNpwp(String(val).replace(/\D/g, "").slice(0, 15))
            }
            placeholder="00.000.000.0-000.000"
          />

          <TextInput
            label="NIB"
            value={nib}
            onChange={(val) =>
              setNib(String(val).replace(/\D/g, "").slice(0, 13))
            }
            placeholder="Nomor Induk Berusaha"
          />
        </div>

        <TextAreaInput
          label="Alamat Perusahaan"
          value={address}
          onChange={setAddress}
          placeholder="Alamat lengkap perusahaan"
          rows={2}
        />
      </div>

      <div className="pt-8">
        <ActionButton
          className="w-full"
          disabled={!isValid}
          onClick={handleNext}
        >
          Lanjut ke Bidang Usaha →
        </ActionButton>
      </div>

    </GlassCard>
  );
}
