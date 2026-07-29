//===================================================
// SUPER TITAN PREMIUM 2026 — Attendance Modal Camera
//===================================================

"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Camera,
  CheckCircle2,
  Clock,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatCard from "@/components/ui/cards/StatCard";
import BaseModal from "@/components/modals/BaseModal";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

type AttendanceType = "CHECK_IN" | "CHECK_OUT";

export default function AttendancePage() {
  const router = useRouter();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [type, setType] = useState<AttendanceType>("CHECK_IN");

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationStatus, setLocationStatus] = useState("Belum ambil lokasi");

  const [foto, setFoto] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [loading, setLoading] = useState(false);

	const [now, setNow] = useState<string>("--:--:--");

	useEffect(() => {
		const updateTime = () => {
			const current = new Date().toLocaleTimeString("id-ID", {
				hour: "2-digit",
				minute: "2-digit",
				second: "2-digit",
				hour12: false,
			});
			setNow(current);
		};

		updateTime();
		const interval = setInterval(updateTime, 1000);

		return () => clearInterval(interval);
	}, []);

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
        setLocationStatus("Lokasi berhasil diambil");
      },
      () => setLocationStatus("GPS gagal / ditolak"),
      { enableHighAccuracy: true }
    );
  };

  /* ================= CAMERA ================= */
  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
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
    setFoto(base64);

    closeCamera();
  };

  useEffect(() => {
    return () => closeCamera();
  }, []);

	/* ================= SUBMIT ================= */
	const submitAttendance = async () => {
		if (!latitude || !longitude) {
			alert("Lokasi belum valid");
			return;
		}

		if (type === "CHECK_IN" && !foto) {
			alert("Foto selfie wajib untuk Check In");
			return;
		}

		setLoading(true);

		try {
			const endpoint =
				type === "CHECK_IN"
					? "company-hrd/absensi/check-in"
					: "company-hrd/absensi/check-out";

			const payload =
				type === "CHECK_IN"
					? {
							latitude,
							longitude,
							foto_selfie: foto,
							user_agent: navigator.userAgent,
						}
					: {
							latitude,
							longitude,
							user_agent: navigator.userAgent,
						};

			const res = await fetch(`${API}/${endpoint}`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				credentials: "include",
				body: JSON.stringify(payload),
			});

			if (!res.ok) {
				const errorText = await res.text();
				throw new Error(errorText);
			}

			alert(
				type === "CHECK_IN"
					? "Check In berhasil"
					: "Check Out berhasil"
			);

			setFoto(null);
		} catch (err: any) {
			console.error("ABSENSI ERROR:", err);
			alert("Gagal submit absensi");
		} finally {
			setLoading(false);
		}
	};

  return (
    <div className="min-h-screen px-4 pb-24 space-y-8">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Absensi Digital"
        subtitle="Validasi lokasi & selfie dengan sistem keamanan"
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

      {/* ================= STATUS CARDS ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Waktu Sekarang" value={now} icon={Clock} variant="info" />
        <StatCard
          title="Tipe Absensi"
          value={type === "CHECK_IN" ? "Check In" : "Check Out"}
          variant={type === "CHECK_IN" ? "success" : "warning"}
        />
					<StatCard
						title="Status Lokasi"
						value={latitude ? "Valid" : "Belum Valid"}
						note={
							latitude && longitude
								? `${locationStatus} • ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
								: locationStatus
						}
						icon={MapPin}
						variant={latitude ? "success" : "warning"}
					/>
      </div>

      {/* ================= MAIN PANEL ================= */}
      <GlassCard className="p-6 space-y-6">

        <div className="flex gap-3">
          <ActionButton
            variant={type === "CHECK_IN" ? "primary" : "outline"}
            onClick={() => setType("CHECK_IN")}
          >
            Check In
          </ActionButton>
          <ActionButton
            variant={type === "CHECK_OUT" ? "primary" : "outline"}
            onClick={() => setType("CHECK_OUT")}
          >
            Check Out
          </ActionButton>
        </div>

        <ActionButton variant="secondary" onClick={getLocation}>
          <MapPin size={16} />
          Ambil Lokasi
        </ActionButton>

        <ActionButton variant="outline" onClick={openCamera}>
          <Camera size={16} />
          Aktifkan Kamera
        </ActionButton>

        {foto && (
          <div className="relative">
            <img
              src={foto}
              alt="Preview"
              className="rounded-2xl border border-white/10"
            />
            <CheckCircle2
              className="absolute top-3 right-3 text-emerald-500"
              size={28}
            />
          </div>
        )}

        <ActionButton
          variant="primary"
          disabled={loading || !latitude || !longitude || !foto}
          onClick={submitAttendance}
          className="w-full text-lg py-3"
        >
          {loading ? "Memproses..." : "Submit Absensi"}
        </ActionButton>
      </GlassCard>

      {/* ================= CAMERA MODAL ================= */}
      <BaseModal open={cameraOpen} onClose={closeCamera}>

        <div className="space-y-6">

          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Ambil Selfie</h2>
            <button onClick={closeCamera}>
              <X size={20} />
            </button>
          </div>

          <div className="relative w-full max-w-2xl mx-auto">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className="
                rounded-2xl
                w-full
                aspect-video
                bg-black
                object-cover
                shadow-[0_20px_50px_rgba(0,0,0,0.3)]
              "
            />
            <div className="absolute inset-0 border border-white/20 rounded-2xl pointer-events-none" />
          </div>

          <canvas ref={canvasRef} className="hidden" />

          <div className="flex justify-center gap-4">
            <ActionButton variant="primary" onClick={capturePhoto}>
              Ambil Gambar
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