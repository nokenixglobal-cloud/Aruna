//=========================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\permintaan-dana\page.tsx
//=========================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Send } from "lucide-react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";
import SelectPremium from "@/components/ui/forms/SelectPremium";


/* ================= TYPES ================= */
type BudgetItem = {
  id: string;
  expense_category_name: string;
  expense_type_name: string;
  budget_amount: number;
  realization_total?: number;
};

export default function AjukanPermintaanDanaPage() {
  const router = useRouter();
  const search = useSearchParams();

  const budgetId = search.get("budget");
  const itemId = search.get("item");

  const [loading, setLoading] = useState(true);
  const [item, setItem] = useState<BudgetItem | null>(null);

  const [nominal, setNominal] = useState(0);
  const [nominalDisplay, setNominalDisplay] = useState("");
  const [keterangan, setKeterangan] = useState("");
 
	const [tanggalKebutuhan, setTanggalKebutuhan] = useState("");
	const [metodePembayaran, setMetodePembayaran] = useState("transfer");
	const [namaPenerima, setNamaPenerima] = useState("");
	const [noHpPenerima, setNoHpPenerima] = useState("");
	const [rekeningTujuan, setRekeningTujuan] = useState("");
	const [lampiran, setLampiran] = useState<File | null>(null);
	const [noInvoice, setNoInvoice] = useState("");
	const [namaBank, setNamaBank] = useState("");
	const [atasNamaRekening, setAtasNamaRekening] = useState("");


  /* ================= FETCH DATA ================= */
  useEffect(() => {
    if (!budgetId || !itemId) return;

    (async () => {
      try {
        const res = await axios.get(`/company/accounting/budgets/${budgetId}`);
        const found = res.data?.items?.find((i: any) => i.id === itemId);
        setItem(found);
      } catch (e) {
        console.error("FETCH ERROR", e);
      } finally {
        setLoading(false);
      }
    })();
  }, [budgetId, itemId]);

  const pagu = Number(item?.budget_amount ?? 0);
  const realisasi = Number(item?.realization_total ?? 0);
  const sisa = pagu - realisasi;

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    if (!item || !nominal) return;
    if (nominal > sisa) return alert("Nominal melebihi sisa pagu");

  try {

    // ⬇️ GANTI BLOK POST INI
    const formData = new FormData();
    formData.append("budget_id", budgetId!);
    formData.append("budget_item_id", itemId!);
    formData.append("amount", String(nominal));
    formData.append("description", keterangan);
    formData.append("needed_date", tanggalKebutuhan);
    formData.append("payment_method", metodePembayaran);
    formData.append("receiver_name", namaPenerima);
    formData.append("bank_account", rekeningTujuan);
    if (lampiran) formData.append("attachment", lampiran);

    await axios.post("/company/accounting/fund-requests", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    alert("Permintaan berhasil diajukan");
    router.push("/dashboard/keuangan/permintaan-dana");
  } catch (e) {
    console.error(e);
    alert("Gagal mengajukan permintaan");
  }
};

  return (
    <div className="px-4 pb-24 space-y-6">
      <PageHeader
        title="Ajukan Permintaan Dana"
        subtitle="Pengajuan dana berdasarkan anggaran"
				className="mt-8"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {loading && <p>Memuat data...</p>}

      {!loading && item && (
        <>
          {/* SUMMARY */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SummaryCard
              title="Total Anggaran"
              value={`Rp ${pagu.toLocaleString("id-ID")}`}
              accent="blue"
            />
            <SummaryCard
              title="Realisasi"
              value={`Rp ${realisasi.toLocaleString("id-ID")}`}
              accent="emerald"
            />
            <SummaryCard
              title="Sisa Pagu"
              value={`Rp ${sisa.toLocaleString("id-ID")}`}
              accent="amber"
            />
          </div>

          <GlassCard className="space-y-6">
						<div className="grid md:grid-cols-2 gap-6">
							<div>
								<div className="text-xs uppercase tracking-wide text-gray-400">
									Kategori
								</div>
								<div className="text-lg font-bold text-primary leading-tight">
									{item.expense_category_name}
								</div>
							</div>

							<div>
								<div className="text-xs uppercase tracking-wide text-gray-400">
									Jenis Biaya
								</div>
								<div className="text-lg font-bold text-emerald-600 leading-tight">
									{item.expense_type_name}
								</div>
							</div>
						</div>


						{/* ================= ROW 1 ================= */}
						<div className="grid md:grid-cols-3 gap-6">
							<DatePicker
								label="Tanggal"
								value={tanggalKebutuhan}
								onChange={(val) => setTanggalKebutuhan(val ?? "")}
							/>

							<TextInput
								label="No. Invoice"
								value={noInvoice}
								onChange={(e: any) => setNoInvoice(e.target.value)}
							/>

							<TextInput
								label="Nominal Pengajuan"
								prefix="Rp"
								value={nominalDisplay}
								onChange={(val: any) => {
									const raw = typeof val === "string" ? val : val?.target?.value;
									const num = Number(raw.replace(/\D/g, ""));
									setNominal(num);
									setNominalDisplay(num ? num.toLocaleString("id-ID") : "");
								}}
							/>
						</div>

						{/* ================= ROW 2 ================= */}
						<div className="grid md:grid-cols-3 gap-6">
							<TextInput
								label="Nama Penerima Dana"
								value={namaPenerima}
								onChange={(e: any) => setNamaPenerima(e.target.value)}
							/>

							<TextInput
								label="No. HP Penerima"
								value={noHpPenerima}
								onChange={(e: any) => setNoHpPenerima(e.target.value)}
							/>

							<div>
								<label className="text-sm font-medium text-gray-600">Metode Pembayaran</label>
								<div className="flex gap-6 mt-2">
									<CheckboxFilterItem
										label="Cash"
										checked={metodePembayaran === "cash"}
										onChange={() => setMetodePembayaran("cash")}
									/>
									<CheckboxFilterItem
										label="Transfer"
										checked={metodePembayaran === "transfer"}
										onChange={() => setMetodePembayaran("transfer")}
									/>
								</div>
							</div>
						</div>

						{/* ================= TRANSFER DETAIL ================= */}
						{metodePembayaran === "transfer" && (
							<div className="grid md:grid-cols-3 gap-6">
								<TextInput
									label="Nama Bank"
									value={namaBank}
									onChange={(val) => setNamaBank(String(val))}
								/>

								<TextInput
									label="No. Rekening"
									value={rekeningTujuan}
									onChange={(val) => setRekeningTujuan(String(val))}
								/>

								<TextInput
									label="Atas Nama Rekening"
									value={atasNamaRekening}
									onChange={(val) => setAtasNamaRekening(String(val))}
								/>
							</div>
						)}


						{/* ================= ROW 3 ================= */}
						<div className="grid md:grid-cols-2 gap-6 items-stretch">
							<div className="min-h-[140px]">
								<TextAreaInput
									label="Keterangan"
									value={keterangan}
									onChange={(e: any) => setKeterangan(e.target.value)}
								/>
							</div>

							<UploadDocumentField
								label="Upload Dokumen"
								onChange={(e: any) => {
									const file = e?.target?.files?.[0];
									if (file) setLampiran(file);
								}}
							/>
						</div>

						{/* ================= SUBMIT ================= */}
						<div className="pt-6">
							<ActionButton variant="primary" icon={Send} onClick={handleSubmit}>
								Kirim Pengajuan
							</ActionButton>
						</div>
          </GlassCard>
        </>
      )}
    </div>
  );
}

