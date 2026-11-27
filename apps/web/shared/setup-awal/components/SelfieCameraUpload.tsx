"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, CheckCircle2, ImagePlus, LoaderCircle, RefreshCw, UserRound } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

function cameraErrorMessage(error: unknown) {
  const name = error instanceof DOMException ? error.name : "";

  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "Akses kamera ditolak. Izinkan kamera untuk situs ini dari ikon gembok di bilah alamat, lalu coba lagi.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "Kamera tidak ditemukan. Sambungkan kamera atau pilih foto selfie dari perangkat.";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "Kamera sedang dipakai aplikasi lain. Tutup aplikasi seperti Zoom atau Teams, lalu coba lagi.";
  }
  if (name === "SecurityError") {
    return "Browser memblokir kamera karena koneksi tidak aman. Buka halaman melalui localhost atau HTTPS.";
  }

  return "Kamera tidak dapat dibuka. Periksa izin kamera browser dan pengaturan privasi kamera Windows, atau pilih foto dari perangkat.";
}

export default function SelfieCameraUpload({ value, onUploaded }: { value: string; onUploaded: (url: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRequestRef = useRef(0);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      void videoRef.current.play().catch(() => undefined);
    }
  }, [stream, cameraOpen]);

  useEffect(() => () => {
    stream?.getTracks().forEach((track) => track.stop());
  }, [stream]);

  useEffect(() => () => {
    if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const closeCamera = () => {
    cameraRequestRef.current += 1;
    stream?.getTracks().forEach((track) => track.stop());
    setStream(null);
    setCameraOpen(false);
  };

  const startCamera = async () => {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Kamera tidak tersedia di browser ini. Pilih foto selfie dari perangkat Anda.");
      return;
    }
    const requestId = ++cameraRequestRef.current;
    setCameraOpen(true);
    try {
      let cameraStream: MediaStream;
      try {
        cameraStream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "user" }, width: { ideal: 1280 }, height: { ideal: 960 } },
        });
      } catch (cause) {
        const name = cause instanceof DOMException ? cause.name : "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") throw cause;
        cameraStream = await navigator.mediaDevices.getUserMedia({ audio: false, video: true });
      }
      if (requestId !== cameraRequestRef.current) {
        cameraStream.getTracks().forEach((track) => track.stop());
        return;
      }
      setStream(cameraStream);
    } catch (cause) {
      setCameraOpen(false);
      setError(cameraErrorMessage(cause));
    }
  };

  const upload = async (file: File) => {
    setError("");
    if (!file.type.startsWith("image/")) {
      setError("File selfie harus berupa gambar.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran foto maksimal 5 MB.");
      return;
    }

    const nextPreview = URL.createObjectURL(file);
    setPreviewUrl(nextPreview);
    setUploading(true);
    const body = new FormData();
    body.append("selfie", file, file.name || "selfie-verifikasi.jpg");

    try {
      const response = await fetch(`${API_URL}/user/verification/selfie`, {
        method: "POST",
        credentials: "include",
        body,
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.message || "Foto selfie gagal diunggah.");
      if (!result?.url) throw new Error("Server tidak mengembalikan alamat foto selfie.");
      onUploaded(result.url);
      closeCamera();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Foto selfie gagal diunggah.");
    } finally {
      setUploading(false);
    }
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setError("Kamera belum siap. Tunggu sebentar lalu coba lagi.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      setError("Foto tidak dapat diproses. Silakan coba lagi.");
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) {
        setError("Foto tidak dapat diproses. Silakan coba lagi.");
        return;
      }
      void upload(new File([blob], `selfie-${Date.now()}.jpg`, { type: "image/jpeg" }));
    }, "image/jpeg", 0.9);
  };

  const shownImage = previewUrl || value;

  return (
    <div className="space-y-3">
      <p className="text-xs leading-5 text-[var(--text-soft)]">Gunakan kamera depan. Pastikan wajah dan KTP terlihat jelas dalam satu foto.</p>

      {cameraOpen ? (
        <div className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-slate-950">
          {stream ? (
            <video ref={videoRef} autoPlay muted playsInline className="aspect-[4/3] w-full object-cover" />
          ) : (
            <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 text-white/75"><LoaderCircle size={25} className="animate-spin" /><span className="text-xs">Membuka kamera…</span></div>
          )}
          <div className="flex items-center justify-between gap-2 bg-slate-950 px-3 py-3">
            <button type="button" onClick={closeCamera} className="rounded-lg px-3 py-2 text-xs font-semibold text-white/75 transition hover:bg-white/10 hover:text-white">Tutup kamera</button>
            <ActionButton variant="primary" disabled={!stream || uploading} loading={uploading} onClick={capture}><span className="inline-flex items-center gap-2"><Camera size={15} />Ambil dan unggah foto</span></ActionButton>
          </div>
        </div>
      ) : shownImage ? (
        <div className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--card)]">
          <div className="relative aspect-[4/3] bg-[var(--surface-soft)]">
            <img src={shownImage} alt="Pratinjau selfie verifikasi" className="h-full w-full object-contain" />
            {uploading && <div className="absolute inset-0 flex items-center justify-center bg-black/45 text-white"><LoaderCircle size={25} className="animate-spin" /></div>}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-soft)] px-3 py-3">
            <p className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${value ? "text-emerald-700 dark:text-emerald-300" : "text-[var(--text-soft)]"}`}>
              {value ? <CheckCircle2 size={14} /> : <LoaderCircle size={14} className={uploading ? "animate-spin" : ""} />}
              {value ? "Foto selfie sudah diunggah" : uploading ? "Mengunggah foto selfie…" : "Foto belum berhasil diunggah"}
            </p>
            <button type="button" disabled={uploading} onClick={() => void startCamera()} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold text-[var(--brand-primary)] transition hover:bg-[var(--brand-primary-soft)] disabled:opacity-50"><RefreshCw size={13} />Ambil ulang</button>
          </div>
        </div>
      ) : (
        <div className="flex min-h-36 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-soft)] bg-[var(--surface-soft)]/45 px-4 py-6 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><UserRound size={20} /></span>
          <p className="mt-2 text-xs font-bold text-[var(--fg)]">Selfie sambil memegang KTP</p>
          <p className="mt-1 text-[10px] text-[var(--text-soft)]">Belum ada foto yang diunggah</p>
        </div>
      )}

      {!cameraOpen && (
        <div className="flex flex-wrap gap-2">
          <ActionButton variant="primary" disabled={uploading} loading={uploading} onClick={() => void startCamera()}><span className="inline-flex items-center gap-2"><Camera size={15} />{shownImage ? "Buka kamera lagi" : "Buka kamera"}</span></ActionButton>
          <button type="button" disabled={uploading} onClick={() => inputRef.current?.click()} className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] px-3 py-2 text-xs font-semibold text-[var(--text-soft)] transition hover:bg-[var(--surface-soft)] disabled:opacity-50"><ImagePlus size={15} />Pilih foto dari perangkat</button>
        </div>
      )}

      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" capture="user" className="hidden" onChange={(event) => {
        const file = event.currentTarget.files?.[0];
        if (file) void upload(file);
        event.currentTarget.value = "";
      }} />

      {error && <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-500/15 bg-rose-500/5 px-3 py-2.5 text-xs leading-5 text-rose-700 dark:text-rose-300"><CameraOff size={14} className="mt-0.5 shrink-0" />{error}</p>}
    </div>
  );
}
