//==========================================================================
// apps\web\app\dashboard\(company)\employee\report\create-bulanan\page.tsx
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
  CalendarDays,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import FormSection from "@/components/ui/forms/FormSection";
import BaseModal from "@/components/modals/BaseModal";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

const MONTH_OPTIONS = [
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
];

export default function CreateMonthlyReportPage() {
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

  const [photos, setPhotos] =
    useState<string[]>([]);

  // =====================================================
  // FORM STATE
  // =====================================================

  const [projectName, setProjectName] =
    useState("");

  const [month, setMonth] =
    useState("");

  const [year, setYear] =
    useState(
      new Date().getFullYear(),
    );

  const [plannedProgress, setPlannedProgress] =
    useState(0);

  const [actualProgress, setActualProgress] =
    useState(0);

  const [deviation, setDeviation] =
    useState(0);

  const [budgetPlan, setBudgetPlan] =
    useState(0);

  const [budgetActual, setBudgetActual] =
    useState(0);

  const [costDeviation, setCostDeviation] =
    useState(0);

  const [kpiAchievement, setKpiAchievement] =
    useState("");

  const [executiveSummary, setExecutiveSummary] =
    useState("");

  const [majorMilestone, setMajorMilestone] =
    useState("");

  const [riskEvaluation, setRiskEvaluation] =
    useState("");

  const [qualityControl, setQualityControl] =
    useState("");

  const [safetyReport, setSafetyReport] =
    useState("");

  const [actionPlanNextMonth, setActionPlanNextMonth] =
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
    useState(
      "Belum mengambil lokasi",
    );

  // =====================================================
  // SUBMIT
  // =====================================================

  const [loading, setLoading] =
    useState(false);

  // =====================================================
  // AUTO CALCULATION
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

  useEffect(() => {
    setCostDeviation(
      budgetActual -
        budgetPlan,
    );
  }, [
    budgetPlan,
    budgetActual,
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
              facingMode:
                "environment",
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

        videoRef.current
          .play()
          .catch(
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
      !month
    ) {
      alert(
        "Lengkapi proyek dan periode laporan.",
      );

      return;
    }

    if (
      year < 2000 ||
      year > 2100
    ) {
      alert(
        "Tahun laporan tidak valid.",
      );

      return;
    }

    setLoading(true);

    try {
      const response =
        await fetch(
          `${API}/company-hrd/project-reports/monthly`,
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

              month,

              year,

              planned_progress:
                plannedProgress,

              actual_progress:
                actualProgress,

              deviation,

              budget_plan:
                budgetPlan,

              budget_actual:
                budgetActual,

              cost_deviation:
                costDeviation,

              kpi_achievement:
                kpiAchievement,

              executive_summary:
                executiveSummary,

              major_milestone:
                majorMilestone,

              risk_evaluation:
                riskEvaluation,

              quality_control:
                qualityControl,

              safety_report:
                safetyReport,

              action_plan_next_month:
                actionPlanNextMonth,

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
        "Laporan Bulanan berhasil dikirim.",
      );

      router.push(
        "/dashboard/employee/report",
      );
    } catch (error) {
      console.error(error);

      alert(
        "Gagal mengirim laporan bulanan.",
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // DERIVED UI
  // =====================================================

  const progressColor =
    deviation > 0
      ? "var(--success)"
      : deviation < 0
        ? "var(--danger)"
        : "var(--text-soft)";

  const progressStatus =
    deviation > 0
      ? "Di atas rencana"
      : deviation < 0
        ? "Di bawah rencana"
        : "Sesuai rencana";

  const costColor =
    costDeviation > 0
      ? "var(--danger)"
      : costDeviation < 0
        ? "var(--success)"
        : "var(--text-soft)";

  const costStatus =
    costDeviation > 0
      ? "Melebihi budget"
      : costDeviation < 0
        ? "Di bawah budget"
        : "Sesuai budget";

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
        title="Buat Laporan Bulanan"
        subtitle="Executive monitoring dan evaluasi performa proyek"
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
          MAIN CARD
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
              PERIOD
          ============================================= */}

          <div className="p-5 sm:p-7">
            <FormSection
              title="Informasi Periode"
              subtitle="Tentukan proyek, bulan, dan tahun laporan."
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
                  onChange={
                    setProjectName
                  }
                  required
                />

                <SearchableSelect
                  label="Bulan"
                  value={month}
                  onChange={(value) =>
                    setMonth(
                      String(value),
                    )
                  }
                  options={
                    MONTH_OPTIONS
                  }
                />

                <NumberInput
                  label="Tahun"
                  value={year}
                  onChange={
                    setYear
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
              subtitle="Pantau pencapaian aktual terhadap baseline rencana proyek."
            >
              <div
                className="
                  grid
                  gap-4
                  lg:grid-cols-2
                "
              >
                <ProgressCard
                  label="Planned Progress"
                  value={
                    plannedProgress
                  }
                  onChange={
                    setPlannedProgress
                  }
                  variant="primary"
                />

                <ProgressCard
                  label="Actual Progress"
                  value={
                    actualProgress
                  }
                  onChange={
                    setActualProgress
                  }
                  variant="success"
                />
              </div>

              <DeviationCard
                label="Deviasi Progress"
                value={deviation}
                color={progressColor}
                status={
                  progressStatus
                }
                negative={
                  deviation < 0
                }
              />
            </FormSection>
          </div>

          {/* =============================================
              COST MONITORING
          ============================================= */}

          <div className="p-5 sm:p-7">
            <FormSection
              title="Monitoring Biaya"
              subtitle="Bandingkan budget yang direncanakan dengan realisasi biaya proyek."
            >
              <div
                className="
                  grid
                  gap-4
                  lg:grid-cols-2
                "
              >
                <CurrencyInput
                  label="Budget Plan"
                  value={
                    budgetPlan
                  }
                  onChange={
                    setBudgetPlan
                  }
                />

                <CurrencyInput
                  label="Budget Actual"
                  value={
                    budgetActual
                  }
                  onChange={
                    setBudgetActual
                  }
                />
              </div>

              <DeviationCard
                label="Deviasi Biaya"
                value={
                  costDeviation
                }
                color={costColor}
                status={
                  costStatus
                }
                negative={
                  costDeviation >
                  0
                }
                currency
              />
            </FormSection>
          </div>

          {/* =============================================
              EXECUTIVE REPORT
          ============================================= */}

          <div className="p-5 sm:p-7">
            <FormSection
              title="Executive Report"
              subtitle="Dokumentasikan evaluasi strategis, milestone, risiko, kualitas, keselamatan, dan agenda bulan berikutnya."
            >
              <div
                className="
                  grid
                  gap-5
                "
              >
                <TextAreaInput
                  label="Executive Summary"
                  value={
                    executiveSummary
                  }
                  onChange={(value) =>
                    setExecutiveSummary(
                      String(value),
                    )
                  }
                />

                <TextAreaInput
                  label="Pencapaian Milestone Utama"
                  value={
                    majorMilestone
                  }
                  onChange={(value) =>
                    setMajorMilestone(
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
                    label="Evaluasi Risiko"
                    value={
                      riskEvaluation
                    }
                    onChange={(
                      value,
                    ) =>
                      setRiskEvaluation(
                        String(value),
                      )
                    }
                  />

                  <TextAreaInput
                    label="Quality Control"
                    value={
                      qualityControl
                    }
                    onChange={(
                      value,
                    ) =>
                      setQualityControl(
                        String(value),
                      )
                    }
                  />
                </div>

                <div
                  className="
                    grid
                    gap-5
                    lg:grid-cols-2
                  "
                >
                  <TextAreaInput
                    label="Safety Report (K3)"
                    value={
                      safetyReport
                    }
                    onChange={(
                      value,
                    ) =>
                      setSafetyReport(
                        String(value),
                      )
                    }
                  />

                  <TextAreaInput
                    label="KPI Achievement"
                    value={
                      kpiAchievement
                    }
                    onChange={(
                      value,
                    ) =>
                      setKpiAchievement(
                        String(value),
                      )
                    }
                  />
                </div>

                <TextAreaInput
                  label="Action Plan Bulan Depan"
                  value={
                    actionPlanNextMonth
                  }
                  onChange={(value) =>
                    setActionPlanNextMonth(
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
              subtitle="Sertakan lokasi dan dokumentasi visual sebagai bukti pendukung laporan."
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
                      latitude !==
                      null
                        ? "color-mix(in srgb, var(--success) 25%, transparent)"
                        : "var(--border-soft)",

                    background:
                      latitude !==
                      null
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

              {/* PHOTO GALLERY */}

              {photos.length >
                0 && (
                <PhotoGallery
                  photos={photos}
                  onRemove={(index) =>
                    setPhotos(
                      (current) =>
                        current.filter(
                          (
                            _,
                            photoIndex,
                          ) =>
                            photoIndex !==
                            index,
                        ),
                    )
                  }
                />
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
                  <ShieldCheck
                    size={18}
                  />
                </div>

                <div>
                  <p className="text-sm font-semibold">
                    Siap mengirim laporan?
                  </p>

                  <p className="mt-0.5 text-xs text-[var(--text-soft)]">
                    Pastikan data monitoring sudah benar.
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
                  sm:min-w-[250px]
                "
              >
                {loading
                  ? "Memproses..."
                  : "Submit Laporan Bulanan"}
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
              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >
                <Camera
                  size={18}
                />
              </div>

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
                  proyek bulan ini.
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
  onChange,
  variant,
}: {
  label: string;
  value: number;
  onChange: (
    value: number,
  ) => void;
  variant:
    | "primary"
    | "success";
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
          background:
            color,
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
        <div>
          <p className="text-sm font-semibold">
            {label}
          </p>

          <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">
            Geser untuk menentukan nilai
          </p>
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
        "
        style={{
          accentColor:
            color,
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

// =====================================================
// DEVIATION CARD
// =====================================================

function DeviationCard({
  label,
  value,
  color,
  status,
  negative,
  currency = false,
}: {
  label: string;
  value: number;
  color: string;
  status: string;
  negative: boolean;
  currency?: boolean;
}) {
  return (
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
        borderColor: `color-mix(in srgb, ${color} 25%, transparent)`,
        background: `color-mix(in srgb, ${color} 7%, transparent)`,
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
            color,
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
              background: `color-mix(in srgb, ${color} 12%, transparent)`,
              color,
            }}
          >
            {negative ? (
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
              {label}
            </p>

            <p className="mt-0.5 text-xs text-[var(--text-soft)]">
              {status}
            </p>
          </div>
        </div>

        <p
          className="
            text-xl
            font-bold
            tracking-tight
            sm:text-right
          "
          style={{
            color,
          }}
        >
          {value > 0 ? "+" : ""}
          {currency
            ? formatCurrency(
                value,
              )
            : `${value}%`}
        </p>
      </div>
    </div>
  );
}

// =====================================================
// NUMBER INPUT
// =====================================================

function NumberInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (
    value: number,
  ) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label
        className="
          block
          text-xs
          font-medium
          text-[var(--text-soft)]
        "
      >
        {label}
      </label>

      <input
        type="number"
        min={2000}
        max={2100}
        value={value}
        onChange={(event) =>
          onChange(
            Number(
              event.target.value,
            ),
          )
        }
        className="
          h-11
          w-full
          rounded-xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-4
          text-sm
          text-[var(--fg)]
          outline-none
          transition
          placeholder:text-[var(--text-muted)]
          focus:border-[var(--brand-primary)]
          focus:ring-2
          focus:ring-[var(--brand-primary-soft)]
        "
      />
    </div>
  );
}

// =====================================================
// CURRENCY INPUT
// =====================================================

function CurrencyInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (
    value: number,
  ) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label
        className="
          block
          text-xs
          font-medium
          text-[var(--text-soft)]
        "
      >
        {label}
      </label>

      <div className="relative">
        <span
          className="
            pointer-events-none
            absolute
            left-4
            top-1/2
            -translate-y-1/2
            text-xs
            font-semibold
            text-[var(--text-soft)]
          "
        >
          Rp
        </span>

        <input
          type="number"
          min={0}
          value={value}
          onChange={(event) =>
            onChange(
              Number(
                event.target.value,
              ),
            )
          }
          className="
            h-11
            w-full
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            pl-11
            pr-4
            text-sm
            font-medium
            text-[var(--fg)]
            outline-none
            transition
            focus:border-[var(--brand-primary)]
            focus:ring-2
            focus:ring-[var(--brand-primary-soft)]
          "
        />
      </div>
    </div>
  );
}

// =====================================================
// PHOTO GALLERY
// =====================================================

function PhotoGallery({
  photos,
  onRemove,
}: {
  photos: string[];
  onRemove: (
    index: number,
  ) => void;
}) {
  return (
    <div
      className="
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-4
      "
    >
      <div
        className="
          mb-4
          flex
          items-center
          justify-between
        "
      >
        <div>
          <p className="text-sm font-semibold">
            Dokumentasi
          </p>

          <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">
            {photos.length} foto
            tersimpan
          </p>
        </div>
      </div>

      <div
        className="
          grid
          grid-cols-2
          gap-3
          md:grid-cols-4
        "
      >
        {photos.map(
          (
            photo,
            index,
          ) => (
            <div
              key={`${index}-${photo.slice(
                -12,
              )}`}
              className="
                group
                relative
                overflow-hidden
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-black
              "
            >
              <img
                src={photo}
                alt={`Dokumentasi ${
                  index + 1
                }`}
                className="
                  aspect-square
                  w-full
                  object-cover
                  transition
                  duration-300
                  group-hover:scale-105
                "
              />

              <button
                type="button"
                onClick={() =>
                  onRemove(
                    index,
                  )
                }
                className="
                  absolute
                  right-2
                  top-2
                  flex
                  h-8
                  w-8
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-white/20
                  bg-black/55
                  text-white
                  shadow-lg
                  backdrop-blur-md
                  transition
                  hover:bg-[var(--danger)]
                "
                aria-label={`Hapus dokumentasi ${
                  index + 1
                }`}
              >
                <X size={14} />
              </button>

              <div
                className="
                  absolute
                  bottom-2
                  left-2
                  rounded-full
                  bg-black/50
                  px-2
                  py-1
                  text-[9px]
                  font-medium
                  text-white
                  backdrop-blur-md
                "
              >
                #{index + 1}
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

// =====================================================
// FORMAT CURRENCY
// =====================================================

function formatCurrency(
  value: number,
) {
  return new Intl.NumberFormat(
    "id-ID",
    {
      maximumFractionDigits: 0,
    },
  ).format(
    Math.abs(value),
  );
}
