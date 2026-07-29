//================================================
// D:\aruna\apps\web\app\employee\request\page.tsx
//================================================

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ClipboardList,
  CheckCircle2,
  Clock,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";

type RequestItem = {
  id: string;
  request_type: string;
  request_date: string;
  reason: string;
  approval_status?: string;
};

export default function RequestPage() {
  const router = useRouter();

  const [openForm, setOpenForm] = useState(false);
  const [type, setType] = useState("OVERTIME");
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [data, setData] = useState<RequestItem[]>([]);

  const [user, setUser] = useState<any>(null);
// ================= LOAD PROFILE (AMBIL USER DARI COOKIE AUTH) =================
useEffect(() => {
  const loadProfile = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/user/me`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!res.ok) {
        console.error("Gagal ambil profile:", res.status);
        return;
      }

      const profile = await res.json();

      // Sesuaikan dengan struktur backend jika perlu
      setUser(profile);

    } catch (err) {
      console.error("Profile error:", err);
    }
  };

  loadProfile();
}, []);


// ================= LOAD DATA (GET BUTUH MANPOWER_ID) =================
const loadData = async () => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/company-hrd/employee-requests`,
      {
        credentials: "include",
        cache: "no-store",
      }
    );

    if (!res.ok) {
      console.error("Gagal load data:", await res.text());
      return;
    }

    const result = await res.json();
    setData(Array.isArray(result) ? result : result?.data ?? []);
  } catch (err) {
    console.error("LoadData error:", err);
  }
};


// ================= SUBMIT (TIDAK PAKAI TOKEN, TIDAK KIRIM MANPOWER_ID) =================
const handleSubmit = async (
  e?: React.MouseEvent<HTMLButtonElement>
) => {
  e?.preventDefault();

  if (!reason.trim() || !date) {
    console.error("Reason atau Date kosong");
    return;
  }

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/company-hrd/employee-requests`,
      {
        method: "POST",
        credentials: "include", // ⬅️ WAJIB untuk cookie auth
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          request_type: type,
          request_date: date,
          reason,
        }),
      }
    );

    if (!res.ok) {
      console.error("Submit gagal:", await res.text());
      return;
    }

    // reload jika manpower_id tersedia
    await loadData();

    setType("OVERTIME");
    setDate("");
    setReason("");
    setOpenForm(false);

  } catch (err) {
    console.error("Submit error:", err);
  }
};


// ================= AUTO LOAD =================
useEffect(() => {
  if (user) {
    loadData();
  }
}, [user]);


// ================= SUMMARY =================
const total = data.length;

const pending = data.filter(
  (d) => d.approval_status?.toLowerCase() === "pending"
).length;

const approved = data.filter(
  (d) => d.approval_status?.toLowerCase() === "approved"
).length;

  return (
    <div className="px-6 pb-24 space-y-8">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Pengajuan Saya"
        subtitle="Kelola lembur, izin & cuti"
        icon={<ClipboardList size={22} />}
        gradient
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ================= STAT SUMMARY ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total Pengajuan"
          value={total}
          icon={ClipboardList}
          variant="info"
        />
        <StatCard
          title="Menunggu"
          value={pending}
          icon={Clock}
          variant="warning"
        />
        <StatCard
          title="Disetujui"
          value={approved}
          icon={CheckCircle2}
          variant="success"
        />
      </div>

      {/* ================= ACTION ================= */}
      {!openForm && (
        <ActionButton
          variant="primary"
          className="w-56 justify-center"
          onClick={() => setOpenForm(true)}
        >
          + Buat Pengajuan
        </ActionButton>
      )}

      {/* ================= FORM ================= */}
      {openForm && (
        <GlassCard className="p-6 space-y-6">

          <div className="grid md:grid-cols-3 gap-4">
            <SelectPremium
              label="Jenis Pengajuan"
              value={type}
              onChange={(v: any) => setType(v)}
              options={[
                { label: "Lembur", value: "OVERTIME" },
                { label: "Izin", value: "IZIN" },
                { label: "Cuti", value: "CUTI" },
              ]}
            />

          <DatePicker
            label="Tanggal"
            value={date}
            onChange={(v: any) => setDate(v)}
          />
          </div>

          <TextAreaInput
            label="Alasan / Keterangan"
            placeholder="Tuliskan alasan secara jelas..."
            value={reason}
            onChange={(v) => setReason(v as string)}
          />

          <div className="flex gap-3 pt-4">
            <ActionButton
              variant="secondary"
              className="w-40 justify-center"
              onClick={() => {
                setOpenForm(false);
                setType("OVERTIME");
                setDate("");
                setReason("");
              }}
            >
              Tutup
            </ActionButton>

            <ActionButton
              variant="primary"
              className="w-56 justify-center"
              onClick={handleSubmit}
            >
              Submit Pengajuan
            </ActionButton>
          </div>
        </GlassCard>
      )}

      {/* ================= LIST ================= */}
      <div className="space-y-4">
        {data.length === 0 && (
          <GlassCard className="text-center py-12 text-sm text-slate-500">
            Belum ada pengajuan.
          </GlassCard>
        )}

        {data.map((item) => {
          const status =
            item.approval_status?.toUpperCase() || "PENDING";

          return (
            <GlassCard
              key={item.id}
              className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="font-semibold text-lg">
                  {item.request_type === "OVERTIME"
                    ? "Lembur"
                    : item.request_type === "IZIN"
                    ? "Izin"
                    : "Cuti"}
                </p>
                <p className="text-sm text-slate-500">
                  {item.request_date}
                </p>
                <p className="text-sm">{item.reason}</p>
              </div>

              <span
                className={`px-4 py-1 text-xs font-semibold rounded-full
                  ${
                    status === "PENDING"
                      ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                      : status === "APPROVED"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                      : "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400"
                  }`}
              >
                {status}
              </span>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}