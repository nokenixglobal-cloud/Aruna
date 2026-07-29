//====================================================================
// SUPER TITAN PREMIUM 2026 — Create Daily Project Report (HARIAN)
// D:\aruna\apps\web\app\employee\report\create-harian\page.tsx
//====================================================================

"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  Camera,
  ShieldCheck,
  X,
  CheckCircle2,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import BaseModal from "@/components/modals/BaseModal";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function CreateDailyReportPage() {
  const router = useRouter();

  /* ================= CAMERA ================= */
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);

  /* ================= FORM STATE ================= */
  const [projectName, setProjectName] = useState("");
  const [workType, setWorkType] = useState("PEKERJAAN_UTAMA");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const [manpowerCount, setManpowerCount] = useState(1);
  const [equipment, setEquipment] = useState("");
  const [materialUsed, setMaterialUsed] = useState("");

  const [description, setDescription] = useState("");
  const [target, setTarget] = useState("");
  const [realization, setRealization] = useState("");
  const [progressToday, setProgressToday] = useState(0);
  const [cumulativeProgress, setCumulativeProgress] = useState(0);

  const [obstacle, setObstacle] = useState("");
  const [solution, setSolution] = useState("");

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationStatus, setLocationStatus] = useState("Belum ambil lokasi");

  const [loading, setLoading] = useState(false);

  /* ================= GPS ================= */
  const getLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus("Browser tidak support GPS");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
        setLocationStatus("Lokasi valid");
      },
      () => setLocationStatus("GPS gagal / ditolak"),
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
    if (!projectName || !date || !description || !latitude) {
      alert("Lengkapi data wajib.");
      return;
    }

    const totalHours =
      startTime && endTime
        ? (new Date(`1970-01-01T${endTime}`).getTime() -
            new Date(`1970-01-01T${startTime}`).getTime()) /
          3600000
        : 0;

    setLoading(true);

    try {
      const res = await fetch(
        `${API}/company-hrd/project-reports/daily`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            project_name: projectName,
            work_type: workType,
            report_date: date,
            start_time: startTime,
            end_time: endTime,
            total_hours: totalHours,
            manpower_count: manpowerCount,
            equipment,
            material_used: materialUsed,
            description,
            target,
            realization,
            progress_today: progressToday,
            cumulative_progress: cumulativeProgress,
            obstacle,
            solution,
            latitude,
            longitude,
            documentation: photos,
            user_agent: navigator.userAgent,
          }),
        }
      );

      if (!res.ok) throw new Error(await res.text());

      alert("Laporan Harian berhasil dikirim");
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
        title="Buat Laporan Harian"
        subtitle="Standar Proyek Profesional"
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
          <DatePicker label="Tanggal" value={date} onChange={setDate} />
          <SelectPremium
            label="Jenis Pekerjaan"
            value={workType}
            onChange={(v:any)=>setWorkType(v)}
            options={[
              { label: "Pekerjaan Utama", value: "PEKERJAAN_UTAMA" },
              { label: "Pekerjaan Tambahan", value: "PEKERJAAN_TAMBAHAN" },
              { label: "Perbaikan", value: "PERBAIKAN" },
            ]}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <input type="time" value={startTime} onChange={(e)=>setStartTime(e.target.value)}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10"/>
          <input type="time" value={endTime} onChange={(e)=>setEndTime(e.target.value)}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10"/>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <input type="number" placeholder="Jumlah Tenaga Kerja"
            value={manpowerCount}
            onChange={(e)=>setManpowerCount(Number(e.target.value))}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10"/>
          <input type="text" placeholder="Peralatan Digunakan"
            value={equipment}
            onChange={(e)=>setEquipment(e.target.value)}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10"/>
          <input type="text" placeholder="Material Digunakan"
            value={materialUsed}
            onChange={(e)=>setMaterialUsed(e.target.value)}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10"/>
        </div>

        <TextAreaInput label="Deskripsi Pekerjaan" value={description} onChange={(v)=>setDescription(v as string)} />
        <TextAreaInput label="Target Hari Ini" value={target} onChange={(v)=>setTarget(v as string)} />
        <TextAreaInput label="Realisasi Hari Ini" value={realization} onChange={(v)=>setRealization(v as string)} />

        <div>
          <label className="text-sm">Progress Hari Ini: {progressToday}%</label>
          <input type="range" min={0} max={100} value={progressToday}
            onChange={(e)=>setProgressToday(Number(e.target.value))}
            className="w-full"/>
        </div>

        <div>
          <label className="text-sm">Progress Kumulatif Proyek: {cumulativeProgress}%</label>
          <input type="range" min={0} max={100} value={cumulativeProgress}
            onChange={(e)=>setCumulativeProgress(Number(e.target.value))}
            className="w-full"/>
        </div>

        <TextAreaInput label="Kendala" value={obstacle} onChange={(v)=>setObstacle(v as string)} />
        <TextAreaInput label="Solusi" value={solution} onChange={(v)=>setSolution(v as string)} />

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
          {loading ? "Memproses..." : "Submit Laporan Harian"}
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