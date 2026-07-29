//====================================================================
// SUPER TITAN PREMIUM 2026 — Create Monthly Project Report (BULANAN)
// D:\aruna\apps\web\app\employee\report\create-bulanan\page.tsx
//====================================================================

"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Camera,
  ShieldCheck,
  X,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import BaseModal from "@/components/modals/BaseModal";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function CreateMonthlyReportPage() {
  const router = useRouter();

  /* ================= CAMERA ================= */
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);

  /* ================= FORM STATE ================= */
  const [projectName, setProjectName] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());

  const [plannedProgress, setPlannedProgress] = useState(0);
  const [actualProgress, setActualProgress] = useState(0);
  const [deviation, setDeviation] = useState(0);

  const [budgetPlan, setBudgetPlan] = useState(0);
  const [budgetActual, setBudgetActual] = useState(0);
  const [costDeviation, setCostDeviation] = useState(0);

  const [kpiAchievement, setKpiAchievement] = useState("");
  const [executiveSummary, setExecutiveSummary] = useState("");
  const [majorMilestone, setMajorMilestone] = useState("");
  const [riskEvaluation, setRiskEvaluation] = useState("");
  const [qualityControl, setQualityControl] = useState("");
  const [safetyReport, setSafetyReport] = useState("");
  const [actionPlanNextMonth, setActionPlanNextMonth] = useState("");

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);

  /* ================= AUTO HITUNG ================= */
  useEffect(() => {
    setDeviation(actualProgress - plannedProgress);
  }, [plannedProgress, actualProgress]);

  useEffect(() => {
    setCostDeviation(budgetActual - budgetPlan);
  }, [budgetPlan, budgetActual]);

  /* ================= GPS ================= */
  const getLocation = () => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
      },
      () => alert("GPS gagal / ditolak"),
      { enableHighAccuracy: true }
    );
  };

  /* ================= CAMERA ================= */
  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });

      streamRef.current = stream;
      setCameraOpen(true);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }, 100);
    } catch {
      alert("Camera tidak bisa diakses");
    }
  };

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx?.drawImage(video, 0, 0);

    const base64 = canvas.toDataURL("image/jpeg");
    setPhotos((prev) => [...prev, base64]);

    closeCamera();
  };

  useEffect(() => {
    return () => closeCamera();
  }, []);

  /* ================= SUBMIT ================= */
  const submitReport = async () => {
    if (!projectName || !month) {
      alert("Lengkapi data wajib.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        `${API}/company-hrd/project-reports/monthly`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            project_name: projectName,
            month,
            year,
            planned_progress: plannedProgress,
            actual_progress: actualProgress,
            deviation,
            budget_plan: budgetPlan,
            budget_actual: budgetActual,
            cost_deviation: costDeviation,
            kpi_achievement: kpiAchievement,
            executive_summary: executiveSummary,
            major_milestone: majorMilestone,
            risk_evaluation: riskEvaluation,
            quality_control: qualityControl,
            safety_report: safetyReport,
            action_plan_next_month: actionPlanNextMonth,
            latitude,
            longitude,
            documentation: photos,
            user_agent: navigator.userAgent,
          }),
        }
      );

      if (!res.ok) throw new Error(await res.text());

      alert("Laporan Bulanan berhasil dikirim");
      router.push("/employee/report");
    } catch (err) {
      console.error(err);
      alert("Gagal submit laporan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-6 pb-24 space-y-8">

      <PageHeader
        title="Buat Laporan Bulanan"
        subtitle="Executive Monitoring & Evaluasi Proyek"
        icon={<ShieldCheck size={22} />}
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

      <GlassCard className="p-6 space-y-6">

        <div className="grid md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Nama Proyek"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10"
          />

          <SelectPremium
            label="Bulan"
            value={month}
            onChange={(v:any)=>setMonth(v)}
            options={[
              { label: "Januari", value: "01" },
              { label: "Februari", value: "02" },
              { label: "Maret", value: "03" },
              { label: "April", value: "04" },
              { label: "Mei", value: "05" },
              { label: "Juni", value: "06" },
              { label: "Juli", value: "07" },
              { label: "Agustus", value: "08" },
              { label: "September", value: "09" },
              { label: "Oktober", value: "10" },
              { label: "November", value: "11" },
              { label: "Desember", value: "12" },
            ]}
          />

          <input
            type="number"
            value={year}
            onChange={(e)=>setYear(Number(e.target.value))}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10"
          />
        </div>

        <div>
          <label>Planned Progress: {plannedProgress}%</label>
          <input type="range" min={0} max={100}
            value={plannedProgress}
            onChange={(e)=>setPlannedProgress(Number(e.target.value))}
            className="w-full"/>
        </div>

        <div>
          <label>Actual Progress: {actualProgress}%</label>
          <input type="range" min={0} max={100}
            value={actualProgress}
            onChange={(e)=>setActualProgress(Number(e.target.value))}
            className="w-full"/>
        </div>

        <div className="font-semibold text-sm">
          Deviasi Progress: {deviation > 0 ? `+${deviation}` : deviation}%
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <input type="number" placeholder="Budget Plan"
            value={budgetPlan}
            onChange={(e)=>setBudgetPlan(Number(e.target.value))}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10"/>

          <input type="number" placeholder="Budget Actual"
            value={budgetActual}
            onChange={(e)=>setBudgetActual(Number(e.target.value))}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10"/>
        </div>

        <div className="font-semibold text-sm">
          Deviasi Biaya: {costDeviation}
        </div>

        <TextAreaInput label="Executive Summary" value={executiveSummary} onChange={(v)=>setExecutiveSummary(v as string)} />
        <TextAreaInput label="Pencapaian Milestone Utama" value={majorMilestone} onChange={(v)=>setMajorMilestone(v as string)} />
        <TextAreaInput label="Evaluasi Risiko" value={riskEvaluation} onChange={(v)=>setRiskEvaluation(v as string)} />
        <TextAreaInput label="Quality Control" value={qualityControl} onChange={(v)=>setQualityControl(v as string)} />
        <TextAreaInput label="Safety Report (K3)" value={safetyReport} onChange={(v)=>setSafetyReport(v as string)} />
        <TextAreaInput label="KPI Achievement" value={kpiAchievement} onChange={(v)=>setKpiAchievement(v as string)} />
        <TextAreaInput label="Action Plan Bulan Depan" value={actionPlanNextMonth} onChange={(v)=>setActionPlanNextMonth(v as string)} />

        <div className="flex gap-3">
          <ActionButton variant="secondary" onClick={getLocation}>
            <MapPin size={16}/> Ambil Lokasi
          </ActionButton>
          <ActionButton variant="outline" onClick={openCamera}>
            <Camera size={16}/> Tambah Dokumentasi
          </ActionButton>
        </div>

        {photos.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {photos.map((p,i)=>(
              <div key={i} className="relative">
                <img src={p} className="rounded-xl"/>
                <button
                  onClick={()=>setPhotos(photos.filter((_,idx)=>idx!==i))}
                  className="absolute top-2 right-2 bg-black/50 rounded-full p-1">
                  <X size={14}/>
                </button>
              </div>
            ))}
          </div>
        )}

        <ActionButton
          variant="primary"
          disabled={loading}
          onClick={submitReport}
          className="w-full py-3 text-lg">
          {loading ? "Memproses..." : "Submit Laporan Bulanan"}
        </ActionButton>

      </GlassCard>

      <BaseModal open={cameraOpen} onClose={closeCamera}>
        <div className="space-y-6">
          <div className="flex justify-between">
            <h2 className="font-semibold">Ambil Dokumentasi</h2>
            <button onClick={closeCamera}><X size={18}/></button>
          </div>

          <video ref={videoRef} playsInline muted autoPlay
            className="rounded-2xl w-full bg-black"/>
          <canvas ref={canvasRef} className="hidden"/>

          <div className="flex justify-center gap-4">
            <ActionButton variant="primary" onClick={capturePhoto}>
              Ambil Foto
            </ActionButton>
            <ActionButton variant="secondary" onClick={closeCamera}>
              Batal
            </ActionButton>
          </div>
        </div>
      </BaseModal>

    </div>
  );
}