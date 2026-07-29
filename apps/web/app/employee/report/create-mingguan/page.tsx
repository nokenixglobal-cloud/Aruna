//====================================================================
// SUPER TITAN PREMIUM 2026 — Create Weekly Project Report (MINGGUAN)
// D:\aruna\apps\web\app\employee\report\create-mingguan\page.tsx
//====================================================================

"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarRange,
  MapPin,
  Camera,
  ShieldCheck,
  X,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import BaseModal from "@/components/modals/BaseModal";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function CreateWeeklyReportPage() {
  const router = useRouter();

  /* ================= CAMERA ================= */
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);

  /* ================= FORM STATE ================= */
  const [projectName, setProjectName] = useState("");
  const [weekStart, setWeekStart] = useState("");
  const [weekEnd, setWeekEnd] = useState("");

  const [plannedProgress, setPlannedProgress] = useState(0);
  const [actualProgress, setActualProgress] = useState(0);
  const [deviation, setDeviation] = useState(0);

  const [summaryWork, setSummaryWork] = useState("");
  const [majorAchievements, setMajorAchievements] = useState("");
  const [issues, setIssues] = useState("");
  const [riskAnalysis, setRiskAnalysis] = useState("");
  const [actionPlanNextWeek, setActionPlanNextWeek] = useState("");
  const [manpowerSummary, setManpowerSummary] = useState("");
  const [equipmentSummary, setEquipmentSummary] = useState("");
  const [materialSummary, setMaterialSummary] = useState("");

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);

  /* ================= AUTO HITUNG DEViasi ================= */
  useEffect(() => {
    setDeviation(actualProgress - plannedProgress);
  }, [plannedProgress, actualProgress]);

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
    if (!projectName || !weekStart || !weekEnd) {
      alert("Lengkapi data wajib.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        `${API}/company-hrd/project-reports/weekly`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            project_name: projectName,
            week_start: weekStart,
            week_end: weekEnd,
            planned_progress: plannedProgress,
            actual_progress: actualProgress,
            deviation,
            summary_work: summaryWork,
            major_achievements: majorAchievements,
            issues,
            risk_analysis: riskAnalysis,
            action_plan_next_week: actionPlanNextWeek,
            manpower_summary: manpowerSummary,
            equipment_summary: equipmentSummary,
            material_summary: materialSummary,
            latitude,
            longitude,
            documentation: photos,
            user_agent: navigator.userAgent,
          }),
        }
      );

      if (!res.ok) throw new Error(await res.text());

      alert("Laporan Mingguan berhasil dikirim");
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
        title="Buat Laporan Mingguan"
        subtitle="Evaluasi & Rekap Proyek Mingguan"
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
          <DatePicker label="Mulai Minggu" value={weekStart} onChange={setWeekStart}/>
          <DatePicker label="Akhir Minggu" value={weekEnd} onChange={setWeekEnd}/>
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

        <div className="text-sm font-semibold">
          Deviasi: {deviation > 0 ? `+${deviation}` : deviation}%
        </div>

        <TextAreaInput label="Ringkasan Pekerjaan Minggu Ini" value={summaryWork} onChange={(v)=>setSummaryWork(v as string)} />
        <TextAreaInput label="Pencapaian Utama" value={majorAchievements} onChange={(v)=>setMajorAchievements(v as string)} />
        <TextAreaInput label="Permasalahan / Issue" value={issues} onChange={(v)=>setIssues(v as string)} />
        <TextAreaInput label="Analisa Risiko" value={riskAnalysis} onChange={(v)=>setRiskAnalysis(v as string)} />
        <TextAreaInput label="Rencana Tindak Lanjut Minggu Depan" value={actionPlanNextWeek} onChange={(v)=>setActionPlanNextWeek(v as string)} />
        <TextAreaInput label="Ringkasan Tenaga Kerja" value={manpowerSummary} onChange={(v)=>setManpowerSummary(v as string)} />
        <TextAreaInput label="Ringkasan Peralatan" value={equipmentSummary} onChange={(v)=>setEquipmentSummary(v as string)} />
        <TextAreaInput label="Ringkasan Material" value={materialSummary} onChange={(v)=>setMaterialSummary(v as string)} />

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
          {loading ? "Memproses..." : "Submit Laporan Mingguan"}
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