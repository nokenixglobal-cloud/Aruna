//=================================================================
// D:\aruna\apps\web\app\employee\components\AttendanceCamera.tsx
//=================================================================

"use client";

import { useEffect, useRef, useState } from "react";
import ActionButton from "@/components/ui/buttons/ActionButton";

type Props = {
  onCapture: (base64: string) => void;
};

export default function AttendanceCamera({ onCapture }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [active, setActive] = useState(false);

  const startCamera = async () => {
    try {
      setActive(true);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });

      streamRef.current = stream;

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }, 100);
    } catch {
      alert("Camera gagal diakses");
      setActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setActive(false);
  };

  const capture = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx?.drawImage(video, 0, 0);

    const base64 = canvas.toDataURL("image/jpeg");
    onCapture(base64);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  return (
    <div className="space-y-2">
      {!active ? (
        <ActionButton variant="outline" onClick={startCamera}>
          Aktifkan Kamera
        </ActionButton>
      ) : (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-64 bg-black rounded-xl"
          />
          <canvas ref={canvasRef} className="hidden" />
          <div className="flex gap-2">
            <ActionButton variant="outline" onClick={capture}>
              Ambil Selfie
            </ActionButton>
            <ActionButton variant="secondary" onClick={stopCamera}>
              Tutup Kamera
            </ActionButton>
          </div>
        </>
      )}
    </div>
  );
}