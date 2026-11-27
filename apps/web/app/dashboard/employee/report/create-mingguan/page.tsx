//==========================================================================
// apps\web\app\dashboard\(company)\employee\report\create-mingguan\page.tsx
//==========================================================================

"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CalendarRange,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  TrendingUp,
  X,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import FormSection from "@/components/ui/forms/FormSection";
import IconWrapper from "@/components/ui/common/IconWrapper";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import BaseModal from "@/components/modals/BaseModal";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

export default function CreateWeeklyReportPage() {
  const router = useRouter();

  // =====================================================
  // CAMERA
  // =====================================================

  const videoRef =
    useRef<HTMLVideoElement | null>(null);

  const canvasRef =
    useRef<HTMLCanvasElement | null>(null);

  const streamRef =
    useRef<MediaStream | null>(null);

  const [cameraOpen, setCameraOpen] =
    useState(false);

  // =====================================================
  // DOCUMENTATION
  // =====================================================

  const [photos, setPhotos] =
    useState<string[]>([]);

  // =====================================================
  // FORM STATE
  // =====================================================

  const [projectName, setProjectName] =
    useState("");

  const [weekStart, setWeekStart] =
    useState("");

  const [weekEnd, setWeekEnd] =
    useState("");

  const [plannedProgress, setPlannedProgress] =
    useState(0);

  const [actualProgress, setActualProgress] =
    useState(0);

  const [deviation, setDeviation] =
    useState(0);

  const [summaryWork, setSummaryWork] =
    useState("");

  const [majorAchievements, setMajorAchievements] =
    useState("");

  const [issues, setIssues] =
    useState("");

  const [riskAnalysis, setRiskAnalysis] =
    useState("");

  const [actionPlanNextWeek, setActionPlanNextWeek] =
    useState("");

  const [manpowerSummary, setManpowerSummary] =
    useState("");

  const [equipmentSummary, setEquipmentSummary] =
    useState("");

  const [materialSummary, setMaterialSummary] =
    useState("");

  // =====================================================
  // LOCATION
  // =====================================================

  const [latitude, setLatitude] =
    useState<number | null>(null);

  const [longitude, setLongitude] =
    useState<number | null>(null);

  const [locationLoading, setLocationLoading] =
    useState(false);

  const [locationStatus, setLocationStatus] =
    useState("Belum mengambil lokasi");

  // =====================================================
  // SUBMIT
  // =====================================================

  const [loading, setLoading] =
    useState(false);

  // =====================================================
  // AUTO DEVIATION
  // =====================================================

  useEffect(() => {
    setDeviation(
      actualProgress -
        plannedProgress,
    );
  }, [
    plannedProgress,
    actualProgress,
  ]);

  // =====================================================
  // GPS
  // =====================================================

  const getLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus(
        "Browser tidak mendukung GPS",
      );

      return;
    }

    setLocationLoading(true);

    setLocationStatus(
      "Mengambil lokasi...",
    );

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(
          position.coords.latitude,
        );

        setLongitude(
          position.coords.longitude,
        );

        setLocationStatus(
          "Lokasi berhasil diambil",
        );

        setLocationLoading(false);
      },
      () => {
        setLocationStatus(
          "GPS gagal atau izin ditolak",
        );

        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  };

  // =====================================================
  // CAMERA
  // =====================================================

  const openCamera = async () => {
    try {
      if (
        !navigator.mediaDevices?.getUserMedia
      ) {
        alert(
          "Browser tidak mendukung kamera.",
        );

        return;
      }

      const stream =
        await navigator.mediaDevices.getUserMedia(
          {
            video: {
              facingMode: "environment",
            },
            audio: false,
          },
        );

      streamRef.current =
        stream;

      setCameraOpen(true);

      setTimeout(() => {
        if (!videoRef.current) {
          return;
        }

        videoRef.current.srcObject =
          stream;

        videoRef.current.play().catch(
          () => undefined,
        );
      }, 100);
    } catch (error) {
      console.error(error);

      alert(
        "Kamera tidak bisa diakses.",
      );
    }
  };

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current
        .getTracks()
        .forEach((track) =>
          track.stop(),
        );

      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject =
        null;
    }

    setCameraOpen(false);
  };

  const capturePhoto = () => {
    if (
      !videoRef.current ||
      !canvasRef.current
    ) {
      return;
    }

    const video =
      videoRef.current;

    const canvas =
      canvasRef.current;

    if (
      video.videoWidth === 0 ||
      video.videoHeight === 0
    ) {
      return;
    }

    canvas.width =
      video.videoWidth;

    canvas.height =
      video.videoHeight;

    const context =
      canvas.getContext("2d");

    if (!context) {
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
        0.88,
      );

    setPhotos((current) => [
      ...current,
      base64,
    ]);

    closeCamera();
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current
          .getTracks()
          .forEach((track) =>
            track.stop(),
          );
      }
    };
  }, []);

  // =====================================================
  // SUBMIT
  // =====================================================

  const submitReport = async () => {
    if (
      !projectName.trim() ||
      !weekStart ||
      !weekEnd
    ) {
      alert(
        "Lengkapi data proyek dan periode laporan.",
      );

      return;
    }

    if (
      weekEnd < weekStart
    ) {
      alert(
        "Tanggal akhir minggu tidak boleh lebih awal dari tanggal mulai.",
      );

      return;
    }

    setLoading(true);

    try {
      const response =
        await fetch(
          `${API}/company-hrd/project-reports/weekly`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            credentials: "include",

            body: JSON.stringify({
              project_name:
                projectName,

              week_start:
                weekStart,

              week_end:
                weekEnd,

              planned_progress:
                plannedProgress,

              actual_progress:
                actualProgress,

              deviation,

              summary_work:
                summaryWork,

              major_achievements:
                majorAchievements,

              issues,

              risk_analysis:
                riskAnalysis,

              action_plan_next_week:
                actionPlanNextWeek,

              manpower_summary:
                manpowerSummary,

              equipment_summary:
                equipmentSummary,

              material_summary:
                materialSummary,

              latitude,

              longitude,

              documentation:
                photos,

              user_agent:
                navigator.userAgent,
            }),
          },
        );

      if (!response.ok) {
        throw new Error(
          await response.text(),
        );
      }

      alert(
        "Laporan Mingguan berhasil dikirim.",
      );

      router.push(
        "/dashboard/employee/report",
      );
    } catch (error) {
      console.error(error);

      alert(
        "Gagal mengirim laporan mingguan.",
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // DEVIATION UI
  // =====================================================

  const deviationPositive =
    deviation > 0;

  const deviationNegative =
    deviation < 0;

  const deviationNeutral =
    deviation === 0;

  const deviationColor =
    deviationPositive
      ? "var(--success)"
      : deviationNegative
        ? "var(--danger)"
        : "var(--text-soft)";

  const deviationLabel =
    deviationPositive
      ? "Di atas rencana"
      : deviationNegative
        ? "Di bawah rencana"
        : "Sesuai rencana";

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <PageHeader
        title="Buat Laporan Mingguan"
        subtitle="Evaluasi dan rekap perkembangan proyek mingguan"
        className="mt-6"        
        icon={
          <ShieldCheck
            size={22}
          />
        }
        gradient
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() =>
              router.back()
            }
          >
            Kembali
          </ActionButton>
        }
      />

      {/* =================================================
          FORM CARD
      ================================================= */}

      <GlassCard
        className="
          overflow-hidden
          border-[var(--border-soft)]
          p-0
        "
      >
        <div
          className="
            divide-y
            divide-[var(--border-soft)]
          "
        >
          {/* =============================================
              PROJECT & PERIOD
          ============================================= */}

          <div className="p-5 sm:p-7">
            <FormSection
              title="Informasi Proyek"
              subtitle="Tentukan proyek dan periode laporan mingguan."
            >
              <div
                className="
                  grid
                  gap-5
                  md:grid-cols-3
                "
              >
                <TextInput
                  label="Nama Proyek"
                  placeholder="Masukkan nama proyek"
                  value={projectName}
                  onChange={(value) =>
                    setProjectName(
                      value,
                    )
                  }
                  required
                />

                <DatePicker
                  label="Mulai Minggu"
                  value={weekStart}
                  onChange={(value) =>
                    setWeekStart(
                      value ?? "",
                    )
                  }
                />

                <DatePicker
                  label="Akhir Minggu"
                  value={weekEnd}
                  onChange={(value) =>
                    setWeekEnd(
                      value ?? "",
                    )
                  }
                />
              </div>
            </FormSection>
          </div>

          {/* =============================================
              PROGRESS
          ============================================= */}

          <div className="p-5 sm:p-7">
            <FormSection
              title="Progress Proyek"
              subtitle="Bandingkan pencapaian aktual dengan target rencana minggu ini."
            >
              <div
                className="
                  grid
                  gap-4
                  lg:grid-cols-2
                "
              >
                {/* PLANNED */}

                <ProgressCard
                  label="Planned Progress"
                  value={
                    plannedProgress
                  }
                  icon={
                    <TrendingUp
                      size={18}
                    />
                  }
                  variant="primary"
                  onChange={
                    setPlannedProgress
                  }
                />

                {/* ACTUAL */}

                <ProgressCard
                  label="Actual Progress"
                  value={
                    actualProgress
                  }
                  icon={
                    <CheckCircle2
                      size={18}
                    />
                  }
                  variant="success"
                  onChange={
                    setActualProgress
                  }
                />
              </div>

              {/* DEVIATION */}

              <div
                className="
                  relative
                  overflow-hidden
                  rounded-2xl
                  border
                  px-5
                  py-4
                "
                style={{
                  borderColor: `color-mix(in srgb, ${deviationColor} 25%, transparent)`,
                  background: `color-mix(in srgb, ${deviationColor} 7%, transparent)`,
                }}
              >
                <div
                  className="
                    absolute
                    inset-y-0
                    left-0
                    w-1
                  "
                  style={{
                    background:
                      deviationColor,
                  }}
                />

                <div
                  className="
                    flex
                    flex-col
                    gap-3
                    sm:flex-row
                    sm:items-center
                    sm:justify-between
                  "
                >
                  <div
                    className="
                      flex
                      items-center
                      gap-3
                    "
                  >
                    <div
                      className="
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-xl
                      "
                      style={{
                        background: `color-mix(in srgb, ${deviationColor} 12%, transparent)`,
                        color:
                          deviationColor,
                      }}
                    >
                      {deviationNegative ? (
                        <AlertTriangle
                          size={17}
                        />
                      ) : (
                        <CheckCircle2
                          size={17}
                        />
                      )}
                    </div>

                    <div>
                      <p className="text-sm font-semibold">
                        Deviasi Progress
                      </p>

                      <p className="mt-0.5 text-xs text-[var(--text-soft)]">
                        {deviationLabel}
                      </p>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <p
                      className="
                        text-2xl
                        font-bold
                        tracking-tight
                      "
                      style={{
                        color:
                          deviationColor,
                      }}
                    >
                      {deviationPositive
                        ? "+"
                        : ""}
                      {deviation}%
                    </p>

                    {!deviationNeutral && (
                      <p className="text-[10px] text-[var(--text-soft)]">
                        Aktual − Planned
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </FormSection>
          </div>

          {/* =============================================
              REPORT DETAILS
          ============================================= */}

          <div className="p-5 sm:p-7">
            <FormSection
              title="Evaluasi Mingguan"
              subtitle="Dokumentasikan hasil pekerjaan, pencapaian, kendala, risiko, dan rencana tindak lanjut."
            >
              <div
                className="
                  grid
                  gap-5
                "
              >
                <TextAreaInput
                  label="Ringkasan Pekerjaan Minggu Ini"
                  value={
                    summaryWork
                  }
                  onChange={(value) =>
                    setSummaryWork(
                      String(value),
                    )
                  }
                />

                <TextAreaInput
                  label="Pencapaian Utama"
                  value={
                    majorAchievements
                  }
                  onChange={(value) =>
                    setMajorAchievements(
                      String(value),
                    )
                  }
                />

                <div
                  className="
                    grid
                    gap-5
                    lg:grid-cols-2
                  "
                >
                  <TextAreaInput
                    label="Permasalahan / Issue"
                    value={issues}
                    onChange={(
                      value,
                    ) =>
                      setIssues(
                        String(value),
                      )
                    }
                  />

                  <TextAreaInput
                    label="Analisa Risiko"
                    value={
                      riskAnalysis
                    }
                    onChange={(
                      value,
                    ) =>
                      setRiskAnalysis(
                        String(value),
                      )
                    }
                  />
                </div>

                <TextAreaInput
                  label="Rencana Tindak Lanjut Minggu Depan"
                  value={
                    actionPlanNextWeek
                  }
                  onChange={(value) =>
                    setActionPlanNextWeek(
                      String(value),
                    )
                  }
                />
              </div>
            </FormSection>
          </div>

          {/* =============================================
              RESOURCES
          ============================================= */}

          <div className="p-5 sm:p-7">
            <FormSection
              title="Ringkasan Sumber Daya"
              subtitle="Rekap penggunaan tenaga kerja, peralatan, dan material selama minggu berjalan."
            >
              <div
                className="
                  grid
                  gap-5
                  lg:grid-cols-3
                "
              >
                <TextAreaInput
                  label="Ringkasan Tenaga Kerja"
                  value={
                    manpowerSummary
                  }
                  onChange={(value) =>
                    setManpowerSummary(
                      String(value),
                    )
                  }
                />

                <TextAreaInput
                  label="Ringkasan Peralatan"
                  value={
                    equipmentSummary
                  }
                  onChange={(value) =>
                    setEquipmentSummary(
                      String(value),
                    )
                  }
                />

                <TextAreaInput
                  label="Ringkasan Material"
                  value={
                    materialSummary
                  }
                  onChange={(value) =>
                    setMaterialSummary(
                      String(value),
                    )
                  }
                />
              </div>
            </FormSection>
          </div>

          {/* =============================================
              LOCATION & DOCUMENTATION
          ============================================= */}

          <div className="p-5 sm:p-7">
            <FormSection
              title="Lokasi & Dokumentasi"
              subtitle="Sertakan lokasi dan dokumentasi visual sebagai bukti laporan proyek."
            >
              <div
                className="
                  grid
                  gap-4
                  lg:grid-cols-[1fr_auto]
                  lg:items-start
                "
              >
                {/* LOCATION */}

                <div
                  className="
                    rounded-2xl
                    border
                    p-4
                  "
                  style={{
                    borderColor:
                      latitude !== null
                        ? "color-mix(in srgb, var(--success) 25%, transparent)"
                        : "var(--border-soft)",

                    background:
                      latitude !== null
                        ? "color-mix(in srgb, var(--success) 6%, transparent)"
                        : "var(--surface-soft)",
                  }}
                >
                  <div
                    className="
                      flex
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
                      "
                      style={{
                        background:
                          latitude !==
                          null
                            ? "color-mix(in srgb, var(--success) 12%, transparent)"
                            : "var(--brand-primary-soft)",

                        color:
                          latitude !==
                          null
                            ? "var(--success)"
                            : "var(--brand-primary)",
                      }}
                    >
                      <MapPin
                        size={18}
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold">
                        {locationStatus}
                      </p>

                      {latitude !==
                        null &&
                        longitude !==
                          null && (
                          <p
                            className="
                              mt-1
                              truncate
                              font-mono
                              text-[10px]
                              text-[var(--text-soft)]
                            "
                          >
                            {latitude},{" "}
                            {longitude}
                          </p>
                        )}
                    </div>
                  </div>
                </div>

                {/* ACTIONS */}

                <div
                  className="
                    flex
                    flex-wrap
                    gap-2
                  "
                >
                  <ActionButton
                    variant="secondary"
                    onClick={
                      getLocation
                    }
                    disabled={
                      locationLoading
                    }
                  >
                    <MapPin
                      size={16}
                    />

                    {locationLoading
                      ? "Mengambil..."
                      : "Ambil Lokasi"}
                  </ActionButton>

                  <ActionButton
                    variant="outline"
                    onClick={
                      openCamera
                    }
                  >
                    <Camera
                      size={16}
                    />

                    Tambah Dokumentasi
                  </ActionButton>
                </div>
              </div>

              {/* GALLERY */}

              {photos.length >
                0 && (
                <div
                  className="
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    p-4
                  "
                >
                  <UploadGalleryField
                    label="Dokumentasi Foto"
                    existingUrls={
                      photos
                    }
                    onRemoveExisting={(
                      urls,
                    ) =>
                      setPhotos(
                        urls,
                      )
                    }
                    maxPreview={4}
                    maxFiles={8}
                  />
                </div>
              )}
            </FormSection>
          </div>

          {/* =============================================
              SUBMIT
          ============================================= */}

          <div
            className="
              bg-[var(--surface-soft)]/40
              p-5
              sm:p-7
            "
          >
            <div
              className="
                flex
                flex-col
                gap-4
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                p-4
                shadow-sm
                sm:flex-row
                sm:items-center
                sm:justify-between
              "
            >
              <div
                className="
                  flex
                  items-center
                  gap-3
                "
              >
                <IconWrapper
                  icon={ShieldCheck}
                  variant="success"
                  size={18}
                />

                <div>
                  <p className="text-sm font-semibold">
                    Siap mengirim laporan?
                  </p>

                  <p className="mt-0.5 text-xs text-[var(--text-soft)]">
                    Pastikan data proyek dan periode sudah benar.
                  </p>
                </div>
              </div>

              <ActionButton
                variant="primary"
                disabled={loading}
                onClick={
                  submitReport
                }
                className="
                  w-full
                  justify-center
                  sm:w-auto
                  sm:min-w-[240px]
                "
              >
                {loading
                  ? "Memproses..."
                  : "Submit Laporan Mingguan"}
              </ActionButton>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* =================================================
          CAMERA MODAL
      ================================================= */}

      <BaseModal
        open={cameraOpen}
        onClose={
          closeCamera
        }
      >
        <div
          className="
            w-full
            space-y-6
            text-[var(--fg)]
          "
        >
          {/* HEADER */}

          <div
            className="
              flex
              items-center
              justify-between
              gap-4
              border-b
              border-[var(--border-soft)]
              pb-4
            "
          >
            <div
              className="
                flex
                items-center
                gap-3
              "
            >
              <IconWrapper
                icon={Camera}
                variant="primary"
                size={18}
              />

              <div>
                <h2
                  className="
                    text-base
                    font-semibold
                    tracking-tight
                  "
                >
                  Ambil Dokumentasi
                </h2>

                <p
                  className="
                    mt-0.5
                    text-xs
                    text-[var(--text-soft)]
                  "
                >
                  Ambil foto dokumentasi
                  proyek minggu ini.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={
                closeCamera
              }
              className="
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-xl
                text-[var(--text-soft)]
                transition
                hover:bg-[var(--brand-primary-soft)]
                hover:text-[var(--brand-primary)]
              "
              aria-label="Tutup kamera"
            >
              <X size={18} />
            </button>
          </div>

          {/* CAMERA */}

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
              playsInline
              muted
              autoPlay
              className="
                aspect-video
                w-full
                object-cover
              "
            />

            <div
              className="
                pointer-events-none
                absolute
                inset-0
                rounded-3xl
                ring-1
                ring-inset
                ring-white/10
              "
            />

            <div
              className="
                pointer-events-none
                absolute
                left-4
                top-4
                rounded-full
                bg-black/45
                px-3
                py-1.5
                text-[10px]
                font-medium
                text-white
                backdrop-blur-md
              "
            >
              Kamera belakang
            </div>
          </div>

          <canvas
            ref={canvasRef}
            className="hidden"
          />

          {/* ACTIONS */}

          <div
            className="
              flex
              flex-col-reverse
              gap-3
              sm:flex-row
              sm:justify-end
            "
          >
            <ActionButton
              variant="secondary"
              onClick={
                closeCamera
              }
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="primary"
              onClick={
                capturePhoto
              }
            >
              <Camera
                size={16}
              />

              Ambil Foto
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}

// =====================================================
// PROGRESS CARD
// =====================================================

function ProgressCard({
  label,
  value,
  icon,
  variant,
  onChange,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  variant:
    | "primary"
    | "success";
  onChange: (
    value: number,
  ) => void;
}) {
  const color =
    variant === "success"
      ? "var(--success)"
      : "var(--brand-primary)";

  return (
    <div
      className="
        relative
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-5
      "
    >
      <div
        className="
          absolute
          inset-x-0
          top-0
          h-0.5
        "
        style={{
          background: color,
        }}
      />

      <div
        className="
          mb-5
          flex
          items-center
          justify-between
          gap-4
        "
      >
        <div
          className="
            flex
            items-center
            gap-3
          "
        >
          <div
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-xl
            "
            style={{
              background: `color-mix(in srgb, ${color} 12%, transparent)`,
              color,
            }}
          >
            {icon}
          </div>

          <div>
            <p className="text-sm font-semibold">
              {label}
            </p>

            <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">
              Geser untuk menentukan nilai
            </p>
          </div>
        </div>

        <span
          className="
            rounded-full
            px-3
            py-1.5
            text-xs
            font-bold
          "
          style={{
            background: `color-mix(in srgb, ${color} 12%, transparent)`,
            color,
          }}
        >
          {value}%
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        onChange={(event) =>
          onChange(
            Number(
              event.target.value,
            ),
          )
        }
        className="
          h-2
          w-full
          cursor-pointer
          appearance-none
          rounded-full
          bg-[var(--border-soft)]
          accent-[var(--brand-primary)]
        "
        style={{
          accentColor: color,
        }}
        aria-label={label}
      />

      <div
        className="
          mt-2
          flex
          justify-between
          text-[10px]
          text-[var(--text-muted)]
        "
      >
        <span>0%</span>
        <span>50%</span>
        <span>100%</span>
      </div>
    </div>
  );
}
