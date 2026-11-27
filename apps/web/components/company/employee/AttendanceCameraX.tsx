//===========================================================
// apps/web/components/company/employee/AttendanceCameraX.tsx
//===========================================================

"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Camera,
  Check,
  Loader2,
  Power,
  RotateCcw,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";

type Props = {
  onCapture: (base64: string) => void;
};

export default function AttendanceCamera({
  onCapture,
}: Props) {
  const videoRef =
    useRef<HTMLVideoElement | null>(null);

  const canvasRef =
    useRef<HTMLCanvasElement | null>(null);

  const streamRef =
    useRef<MediaStream | null>(null);

  const [active, setActive] =
    useState(false);

  const [starting, setStarting] =
    useState(false);

  const [error, setError] =
    useState("");

  // =====================================================
  // STOP CAMERA
  // =====================================================

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current
        .getTracks()
        .forEach((track) => track.stop());

      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setActive(false);
    setStarting(false);
  }, []);

  // =====================================================
  // START CAMERA
  // =====================================================

  const startCamera = async () => {
    if (starting || active) return;

    try {
      setStarting(true);
      setError("");

      if (
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        throw new Error(
          "Browser tidak mendukung akses kamera.",
        );
      }

      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
          },
          audio: false,
        });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject =
          stream;

        await videoRef.current.play();
      }

      setActive(true);
    } catch (err) {
      const message =
        err instanceof DOMException &&
        err.name === "NotAllowedError"
          ? "Akses kamera ditolak. Silakan izinkan kamera pada browser Anda."
          : err instanceof DOMException &&
              err.name === "NotFoundError"
            ? "Kamera tidak ditemukan pada perangkat ini."
            : err instanceof Error
              ? err.message
              : "Kamera gagal diakses.";

      setError(message);

      stopCamera();
    } finally {
      setStarting(false);
    }
  };

  // =====================================================
  // CAPTURE
  // =====================================================

  const capture = () => {
    const video =
      videoRef.current;

    const canvas =
      canvasRef.current;

    if (
      !video ||
      !canvas ||
      !video.videoWidth ||
      !video.videoHeight
    ) {
      setError(
        "Kamera belum siap. Silakan tunggu sebentar.",
      );

      return;
    }

    canvas.width =
      video.videoWidth;

    canvas.height =
      video.videoHeight;

    const context =
      canvas.getContext("2d");

    if (!context) {
      setError(
        "Gagal memproses gambar kamera.",
      );

      return;
    }

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height,
    );

    const base64 =
      canvas.toDataURL(
        "image/jpeg",
        0.9,
      );

    onCapture(base64);
  };

  // =====================================================
  // CLEANUP
  // =====================================================

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <section
      className="
        relative
        overflow-hidden
        rounded-[28px]
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        shadow-[0_20px_70px_rgba(0,0,0,0.12)]
        transition-colors
        duration-300
      "
    >

      {/* =================================================
          AMBIENT GLOW
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          -right-24
          -top-24
          h-64
          w-64
          rounded-full
          bg-[var(--brand-primary)]
          opacity-[0.06]
          blur-3xl
        "
      />


      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          relative
          flex
          items-center
          justify-between
          gap-4
          border-b
          border-[var(--border-soft)]
          px-5
          py-4
          sm:px-6
        "
      >

        <div
          className="
            flex
            min-w-0
            items-center
            gap-3
          "
        >

          <div
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--brand-primary)]
            "
          >
            <Camera size={19} />
          </div>

          <div className="min-w-0">

            <h3
              className="
                truncate
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Kamera Absensi
            </h3>

            <p
              className="
                mt-0.5
                text-[11px]
                text-[var(--text-soft)]
              "
            >
              Ambil foto untuk verifikasi kehadiran
            </p>

          </div>

        </div>


        {/* STATUS */}

        <div
          className="
            flex
            shrink-0
            items-center
            gap-1.5
            rounded-full
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-2.5
            py-1.5
          "
        >

          <span
            className={`
              h-1.5
              w-1.5
              rounded-full
              ${
                active
                  ? "bg-[var(--success)] shadow-[0_0_8px_var(--success)]"
                  : "bg-[var(--text-muted)]"
              }
            `}
          />

          <span
            className="
              hidden
              text-[9px]
              font-semibold
              uppercase
              tracking-wider
              text-[var(--text-soft)]
              sm:block
            "
          >
            {active
              ? "Aktif"
              : "Standby"}
          </span>

        </div>

      </div>


      {/* =================================================
          BODY
      ================================================= */}

      <div className="relative p-5 sm:p-6">

        {!active ? (

          /* =============================================
             CAMERA OFF
          ============================================= */

          <div
            className="
              flex
              min-h-[280px]
              flex-col
              items-center
              justify-center
              rounded-3xl
              border
              border-dashed
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-6
              py-10
              text-center
            "
          >

            <div
              className="
                mb-5
                flex
                h-16
                w-16
                items-center
                justify-center
                rounded-3xl
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              {starting ? (
                <Loader2
                  size={28}
                  className="animate-spin"
                />
              ) : (
                <UserRound size={28} />
              )}
            </div>

            <h4
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              {starting
                ? "Mengaktifkan kamera..."
                : "Kamera belum aktif"}
            </h4>

            <p
              className="
                mt-2
                max-w-sm
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              Aktifkan kamera untuk mengambil
              foto selfie sebagai bukti
              kehadiran.
            </p>


            {error && (
              <div
                className="
                  mt-4
                  max-w-md
                  rounded-xl
                  border
                  border-[var(--danger)]/20
                  bg-[var(--danger)]/10
                  px-4
                  py-2.5
                  text-xs
                  text-[var(--danger)]
                "
              >
                {error}
              </div>
            )}


            <div className="mt-6">

              <ActionButton
                variant="primary"
                onClick={startCamera}
                disabled={starting}
              >
                <span
                  className="
                    flex
                    items-center
                    gap-2
                  "
                >
                  {starting ? (
                    <Loader2
                      size={15}
                      className="animate-spin"
                    />
                  ) : (
                    <Camera size={15} />
                  )}

                  {starting
                    ? "Mengaktifkan..."
                    : "Aktifkan Kamera"}
                </span>
              </ActionButton>

            </div>

          </div>

        ) : (

          /* =============================================
             CAMERA ACTIVE
          ============================================= */

          <div className="space-y-4">

            {/* CAMERA VIEW */}

            <div
              className="
                relative
                overflow-hidden
                rounded-3xl
                border
                border-[var(--border-soft)]
                bg-black
                shadow-2xl
              "
            >

              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="
                  aspect-video
                  h-auto
                  w-full
                  object-cover
                "
              />


              {/* CAMERA OVERLAY */}

              <div
                className="
                  pointer-events-none
                  absolute
                  inset-0
                "
              >

                {/* Top status */}

                <div
                  className="
                    absolute
                    left-4
                    top-4
                    flex
                    items-center
                    gap-2
                    rounded-full
                    border
                    border-white/10
                    bg-black/45
                    px-3
                    py-1.5
                    text-[9px]
                    font-semibold
                    uppercase
                    tracking-wider
                    text-white
                    backdrop-blur-md
                  "
                >

                  <span
                    className="
                      h-1.5
                      w-1.5
                      animate-pulse
                      rounded-full
                      bg-red-400
                    "
                  />

                  Camera Live

                </div>


                {/* Face guide */}

                <div
                  className="
                    absolute
                    left-1/2
                    top-1/2
                    h-40
                    w-32
                    -translate-x-1/2
                    -translate-y-1/2
                    rounded-[45%]
                    border
                    border-white/50
                    shadow-[0_0_0_9999px_rgba(0,0,0,0.18)]
                    sm:h-48
                    sm:w-40
                  "
                />


                {/* Bottom instruction */}

                <div
                  className="
                    absolute
                    bottom-4
                    left-1/2
                    -translate-x-1/2
                    whitespace-nowrap
                    rounded-full
                    bg-black/45
                    px-4
                    py-2
                    text-[10px]
                    font-medium
                    text-white/90
                    backdrop-blur-md
                  "
                >
                  Posisikan wajah di dalam area
                </div>

              </div>

            </div>


            {/* CANVAS */}

            <canvas
              ref={canvasRef}
              className="hidden"
            />


            {/* ERROR */}

            {error && (
              <div
                className="
                  flex
                  items-start
                  gap-2
                  rounded-xl
                  border
                  border-[var(--danger)]/20
                  bg-[var(--danger)]/10
                  px-4
                  py-3
                  text-xs
                  text-[var(--danger)]
                "
              >
                <X
                  size={14}
                  className="mt-0.5 shrink-0"
                />

                <span>
                  {error}
                </span>
              </div>
            )}


            {/* =================================================
                ACTIONS
            ================================================= */}

            <div
              className="
                flex
                flex-col-reverse
                gap-2
                sm:flex-row
                sm:items-center
                sm:justify-between
              "
            >

              <ActionButton
                variant="secondary"
                onClick={stopCamera}
              >
                <span
                  className="
                    flex
                    items-center
                    gap-2
                  "
                >
                  <Power size={15} />
                  Tutup Kamera
                </span>
              </ActionButton>


              <ActionButton
                variant="primary"
                onClick={capture}
              >
                <span
                  className="
                    flex
                    items-center
                    gap-2
                  "
                >
                  <Check size={15} />
                  Ambil Selfie
                </span>
              </ActionButton>

            </div>


            {/* SECURITY INFO */}

            <div
              className="
                flex
                items-start
                gap-3
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-4
                py-3
              "
            >

              <ShieldCheck
                size={16}
                className="
                  mt-0.5
                  shrink-0
                  text-[var(--brand-primary)]
                "
              />

              <p
                className="
                  text-[10px]
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                Pastikan wajah terlihat jelas
                dan pencahayaan cukup sebelum
                mengambil selfie.
              </p>

            </div>

          </div>

        )}

      </div>

    </section>
  );
}