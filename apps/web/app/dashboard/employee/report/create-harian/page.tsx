//==========================================================================
// apps\web\app\dashboard\(company)\employee\report\create-harian\page.tsx
//==========================================================================

"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  Camera,
  ShieldCheck,
  CheckCircle2,
  Users,
  Target,
  AlertTriangle,
  Navigation,
  Send,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import FormSection from "@/components/ui/forms/FormSection";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import ActionBar from "@/components/ui/common/ActionBar";
import IconWrapper from "@/components/ui/common/IconWrapper";
import BaseModal from "@/components/modals/BaseModal";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

const MAX_DOCUMENTATION = 8;

export default function CreateDailyReportPage() {
  const router = useRouter();

  // ============================================================
  // CAMERA
  // ============================================================

  const videoRef =
    useRef<HTMLVideoElement | null>(null);

  const canvasRef =
    useRef<HTMLCanvasElement | null>(null);

  const streamRef =
    useRef<MediaStream | null>(null);

  const [cameraOpen, setCameraOpen] =
    useState(false);

  const [photos, setPhotos] =
    useState<File[]>([]);

  // ============================================================
  // FORM STATE
  // ============================================================

  const [projectName, setProjectName] =
    useState("");

  const [workType, setWorkType] =
    useState("PEKERJAAN_UTAMA");

  const [date, setDate] =
    useState("");

  const [startTime, setStartTime] =
    useState("");

  const [endTime, setEndTime] =
    useState("");

  const [manpowerCount, setManpowerCount] =
    useState(1);

  const [equipment, setEquipment] =
    useState("");

  const [materialUsed, setMaterialUsed] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [target, setTarget] =
    useState("");

  const [realization, setRealization] =
    useState("");

  const [progressToday, setProgressToday] =
    useState(0);

  const [cumulativeProgress, setCumulativeProgress] =
    useState(0);

  const [obstacle, setObstacle] =
    useState("");

  const [solution, setSolution] =
    useState("");

  // ============================================================
  // LOCATION
  // ============================================================

  const [latitude, setLatitude] =
    useState<number | null>(null);

  const [longitude, setLongitude] =
    useState<number | null>(null);

  const [locationStatus, setLocationStatus] =
    useState("Belum mengambil lokasi");

  const [loading, setLoading] =
    useState(false);

  // ============================================================
  // GPS
  // ============================================================

  const getLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus(
        "Browser tidak mendukung GPS",
      );

      return;
    }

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
          "Lokasi berhasil diverifikasi",
        );
      },
      () => {
        setLocationStatus(
          "GPS gagal atau izin ditolak",
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  };

  // ============================================================
  // CAMERA
  // ============================================================

  const openCamera = async () => {
    if (
      photos.length >=
      MAX_DOCUMENTATION
    ) {
      alert(
        `Maksimal ${MAX_DOCUMENTATION} dokumentasi.`,
      );

      return;
    }

    try {
      const stream =
        await navigator.mediaDevices.getUserMedia(
          {
            video: {
              facingMode: {
                ideal: "environment",
              },
            },
            audio: false,
          },
        );

      streamRef.current =
        stream;

      setCameraOpen(true);

      window.setTimeout(() => {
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
        "Camera tidak bisa diakses. Pastikan izin kamera telah diberikan.",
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

    if (
      photos.length >=
      MAX_DOCUMENTATION
    ) {
      closeCamera();

      return;
    }

    const video =
      videoRef.current;

    const canvas =
      canvasRef.current;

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

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          return;
        }

        const file = new File(
          [
            blob,
          ],
          `dokumentasi-${Date.now()}.jpg`,
          {
            type: "image/jpeg",
          },
        );

        setPhotos((current) => [
          ...current,
          file,
        ]);

        closeCamera();
      },
      "image/jpeg",
      0.9,
    );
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

  // ============================================================
  // FILE -> BASE64
  // ============================================================

  const fileToBase64 = (
    file: File,
  ): Promise<string> => {
    return new Promise(
      (resolve, reject) => {
        const reader =
          new FileReader();

        reader.onload = () =>
          resolve(
            String(
              reader.result,
            ),
          );

        reader.onerror =
          reject;

        reader.readAsDataURL(
          file,
        );
      },
    );
  };

  // ============================================================
  // SUBMIT
  // ============================================================

  const submitReport = async () => {
    if (
      !projectName.trim() ||
      !date ||
      !description.trim() ||
      latitude === null ||
      longitude === null
    ) {
      alert(
        "Lengkapi data wajib dan ambil lokasi terlebih dahulu.",
      );

      return;
    }

    const totalHours =
      startTime && endTime
        ? (
            new Date(
              `1970-01-01T${endTime}`,
            ).getTime() -
            new Date(
              `1970-01-01T${startTime}`,
            ).getTime()
          ) / 3600000
        : 0;

    setLoading(true);

    try {
      const documentation =
        await Promise.all(
          photos.map(
            fileToBase64,
          ),
        );

      const res = await fetch(
        `${API}/company-hrd/project-reports/daily`,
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

            work_type:
              workType,

            report_date:
              date,

            start_time:
              startTime,

            end_time:
              endTime,

            total_hours:
              totalHours,

            manpower_count:
              manpowerCount,

            equipment,

            material_used:
              materialUsed,

            description,

            target,

            realization,

            progress_today:
              progressToday,

            cumulative_progress:
              cumulativeProgress,

            obstacle,

            solution,

            latitude,

            longitude,

            documentation,

            user_agent:
              navigator.userAgent,
          }),
        },
      );

      if (!res.ok) {
        throw new Error(
          await res.text(),
        );
      }

      alert(
        "Laporan Harian berhasil dikirim.",
      );

      router.push(
        "/dashboard/employee/report",
      );
    } catch (error) {
      console.error(error);

      alert(
        "Gagal submit laporan.",
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      {/* ========================================================
          PAGE HEADER
      ======================================================== */}

      <PageHeader
        title="Buat Laporan Harian"
        subtitle="Dokumentasikan aktivitas proyek secara terstruktur dan profesional."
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

      {/* ========================================================
          MAIN CARD
      ======================================================== */}

      <GlassCard
        className="
          overflow-hidden
          border
          border-[var(--border-soft)]
          p-0
          shadow-xl
          shadow-black/[0.03]
        "
      >
        {/* ======================================================
            FORM CONTENT
        ====================================================== */}

        <div
          className="
            divide-y
            divide-[var(--border-soft)]
          "
        >
          {/* ====================================================
              INFORMASI LAPORAN
          ==================================================== */}

          <div className="p-5 sm:p-7 lg:p-8">
            <FormSection
              title="Informasi Laporan"
              subtitle="Tentukan proyek, tanggal, dan jenis pekerjaan."
              icon={CalendarDays}
              iconVariant="primary"
              divider
            >
              <div
                className="
                  grid
                  gap-5
                  md:grid-cols-2
                  xl:grid-cols-3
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
                  label="Tanggal"
                  value={date}
                  onChange={(value) =>
                    setDate(
                      value ?? "",
                    )
                  }
                />

                <SearchableSelect
                  label="Jenis Pekerjaan"
                  value={workType}
                  onChange={(
                    value: any,
                  ) =>
                    setWorkType(
                      value,
                    )
                  }
                  options={[
                    {
                      label:
                        "Pekerjaan Utama",
                      value:
                        "PEKERJAAN_UTAMA",
                    },
                    {
                      label:
                        "Pekerjaan Tambahan",
                      value:
                        "PEKERJAAN_TAMBAHAN",
                    },
                    {
                      label:
                        "Perbaikan",
                      value:
                        "PERBAIKAN",
                    },
                  ]}
                />
              </div>
            </FormSection>
          </div>

          {/* ====================================================
              WAKTU
          ==================================================== */}

          <div className="p-5 sm:p-7 lg:p-8">
            <FormSection
              title="Waktu Pekerjaan"
              subtitle="Catat waktu mulai dan selesai pekerjaan."
              icon={Clock}
              iconVariant="info"
              divider
            >
              <div
                className="
                  grid
                  gap-5
                  md:grid-cols-2
                "
              >
                <TextInput
                  label="Waktu Mulai"
                  type="time"
                  value={startTime}
                  onChange={(value) =>
                    setStartTime(
                      value,
                    )
                  }
                />

                <TextInput
                  label="Waktu Selesai"
                  type="time"
                  value={endTime}
                  onChange={(value) =>
                    setEndTime(
                      value,
                    )
                  }
                />
              </div>
            </FormSection>
          </div>

          {/* ====================================================
              SUMBER DAYA
          ==================================================== */}

          <div className="p-5 sm:p-7 lg:p-8">
            <FormSection
              title="Sumber Daya"
              subtitle="Catat tenaga kerja, peralatan, dan material yang digunakan."
              icon={Users}
              iconVariant="secondary"
              divider
            >
              <div
                className="
                  grid
                  gap-5
                  md:grid-cols-2
                  xl:grid-cols-3
                "
              >
                <TextInput
                  label="Jumlah Tenaga Kerja"
                  type="number"
                  min={0}
                  placeholder="0"
                  value={manpowerCount}
                  onValueChange={(
                    value,
                  ) => {
                    setManpowerCount(
                      Number(
                        value || 0,
                      ),
                    );
                  }}
                />

                <TextInput
                  label="Peralatan Digunakan"
                  placeholder="Contoh: Excavator, crane..."
                  value={equipment}
                  onChange={(value) =>
                    setEquipment(
                      value,
                    )
                  }
                />

                <TextInput
                  label="Material Digunakan"
                  placeholder="Contoh: Semen, besi, pasir..."
                  value={materialUsed}
                  onChange={(value) =>
                    setMaterialUsed(
                      value,
                    )
                  }
                />
              </div>
            </FormSection>
          </div>

          {/* ====================================================
              DETAIL PEKERJAAN
          ==================================================== */}

          <div className="p-5 sm:p-7 lg:p-8">
            <FormSection
              title="Detail Pekerjaan"
              subtitle="Jelaskan pekerjaan, target, dan realisasi pekerjaan hari ini."
              icon={Target}
              iconVariant="primary"
              divider
            >
              <div className="space-y-5">
                <TextAreaInput
                  label="Deskripsi Pekerjaan"
                  value={
                    description
                  }
                  onChange={(
                    value,
                  ) =>
                    setDescription(
                      value as string,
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
                    label="Target Hari Ini"
                    value={
                      target
                    }
                    onChange={(
                      value,
                    ) =>
                      setTarget(
                        value as string,
                      )
                    }
                  />

                  <TextAreaInput
                    label="Realisasi Hari Ini"
                    value={
                      realization
                    }
                    onChange={(
                      value,
                    ) =>
                      setRealization(
                        value as string,
                      )
                    }
                  />
                </div>
              </div>
            </FormSection>
          </div>

          {/* ====================================================
              PROGRESS
          ==================================================== */}

          <div className="p-5 sm:p-7 lg:p-8">
            <FormSection
              title="Progress Proyek"
              subtitle="Perbarui progress pekerjaan hari ini dan progress kumulatif proyek."
              icon={CheckCircle2}
              iconVariant="success"
              divider
            >
              <div
                className="
                  grid
                  gap-5
                  lg:grid-cols-2
                "
              >
                <ProgressCard
                  label="Progress Hari Ini"
                  value={
                    progressToday
                  }
                  onChange={
                    setProgressToday
                  }
                />

                <ProgressCard
                  label="Progress Kumulatif Proyek"
                  value={
                    cumulativeProgress
                  }
                  onChange={
                    setCumulativeProgress
                  }
                />
              </div>
            </FormSection>
          </div>

          {/* ====================================================
              KENDALA
          ==================================================== */}

          <div className="p-5 sm:p-7 lg:p-8">
            <FormSection
              title="Kendala & Solusi"
              subtitle="Catat kendala yang muncul dan tindakan penyelesaiannya."
              icon={AlertTriangle}
              iconVariant="warning"
              divider
            >
              <div
                className="
                  grid
                  gap-5
                  lg:grid-cols-2
                "
              >
                <TextAreaInput
                  label="Kendala"
                  value={
                    obstacle
                  }
                  onChange={(
                    value,
                  ) =>
                    setObstacle(
                      value as string,
                    )
                  }
                />

                <TextAreaInput
                  label="Solusi"
                  value={
                    solution
                  }
                  onChange={(
                    value,
                  ) =>
                    setSolution(
                      value as string,
                    )
                  }
                />
              </div>
            </FormSection>
          </div>

          {/* ====================================================
              LOKASI & DOKUMENTASI
          ==================================================== */}

          <div className="p-5 sm:p-7 lg:p-8">
            <FormSection
              title="Lokasi & Dokumentasi"
              subtitle="Sertakan lokasi dan dokumentasi visual sebagai bukti pekerjaan."
              icon={MapPin}
              iconVariant={
                latitude !== null
                  ? "success"
                  : "primary"
              }
              divider
            >
              <div className="space-y-6">
                {/* =================================================
                    ACTION BAR
                ================================================= */}

                <ActionBar
                  title="Verifikasi Lapangan"
                  subtitle="Ambil lokasi dan tambahkan dokumentasi pekerjaan."
                  icon={
                    <Navigation
                      size={18}
                    />
                  }
                  status={{
                    label:
                      latitude !== null
                        ? "Lokasi terverifikasi"
                        : "Belum diverifikasi",
                    tone:
                      latitude !== null
                        ? "success"
                        : "neutral",
                  }}
                  layout="custom"
                  noDivider
                  actions={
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
                      >
                        <MapPin
                          size={16}
                        />
                        Ambil Lokasi
                      </ActionButton>

                      <ActionButton
                        variant="outline"
                        onClick={
                          openCamera
                        }
                        disabled={
                          photos.length >=
                          MAX_DOCUMENTATION
                        }
                      >
                        <Camera
                          size={16}
                        />
                        Tambah Dokumentasi
                      </ActionButton>
                    </div>
                  }
                />

                {/* =================================================
                    LOCATION STATUS
                ================================================= */}

                <LocationStatus
                  status={
                    locationStatus
                  }
                  latitude={
                    latitude
                  }
                  longitude={
                    longitude
                  }
                />

                {/* =================================================
                    DOCUMENTATION
                ================================================= */}

                <UploadGalleryField
                  label="Dokumentasi Pekerjaan"
                  files={photos}
                  onChange={
                    setPhotos
                  }
                  maxFiles={
                    MAX_DOCUMENTATION
                  }
                  maxPreview={4}
                />
              </div>
            </FormSection>
          </div>

          {/* ====================================================
              SUBMIT
          ==================================================== */}

          <div
            className="
              bg-gradient-to-r
              from-[var(--surface-soft)]
              via-[var(--surface)]
              to-[var(--surface-soft)]
              p-5
              sm:p-7
              lg:p-8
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
                sm:p-5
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
                  <p
                    className="
                      text-sm
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    Siap mengirim laporan?
                  </p>

                  <p
                    className="
                      mt-0.5
                      text-xs
                      text-[var(--text-soft)]
                    "
                  >
                    Pastikan data laporan
                    dan lokasi sudah benar.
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
                  px-6
                  py-3
                  sm:w-auto
                "
              >
                <Send
                  size={17}
                />

                {loading
                  ? "Memproses..."
                  : "Submit Laporan Harian"}
              </ActionButton>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* ========================================================
          CAMERA MODAL
      ======================================================== */}

      <BaseModal
        open={cameraOpen}
        onClose={
          closeCamera
        }
      >
        <div
          className="
            w-full
            max-w-3xl
            space-y-5
            text-[var(--fg)]
          "
        >
          {/* =====================================================
              CAMERA HEADER
          ===================================================== */}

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
                min-w-0
                items-center
                gap-3
              "
            >
              <IconWrapper
                icon={Camera}
                variant="primary"
                size={18}
              />

              <div className="min-w-0">
                <h2
                  className="
                    text-base
                    font-semibold
                    text-[var(--fg)]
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
                  Pastikan objek pekerjaan
                  terlihat jelas sebelum
                  mengambil foto.
                </p>
              </div>
            </div>

            <IconAction
              variant="close"
              style="ghost"
              size="md"
              onClick={
                closeCamera
              }
            />
          </div>

          {/* =====================================================
              CAMERA VIEW
          ===================================================== */}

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
                bg-gradient-to-t
                from-black/30
                via-transparent
                to-black/10
              "
            />

            <div
              className="
                pointer-events-none
                absolute
                inset-6
                rounded-2xl
                border
                border-white/30
              "
            />
          </div>

          <canvas
            ref={canvasRef}
            className="hidden"
          />

          {/* =====================================================
              CAMERA ACTION
          ===================================================== */}

          <div
            className="
              flex
              flex-col-reverse
              gap-3
              sm:flex-row
              sm:justify-center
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
                size={17}
              />
              Ambil Foto
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}

//==========================================================================
// PROGRESS CARD
//==========================================================================

interface ProgressCardProps {
  label: string;
  value: number;
  onChange: (
    value: number,
  ) => void;
}

function ProgressCard({
  label,
  value,
  onChange,
}: ProgressCardProps) {
  return (
    <div
      className="
        group
        rounded-3xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-5
        transition-all
        duration-300
        hover:border-[var(--brand-primary)]
        hover:shadow-lg
        hover:shadow-[var(--brand-primary)]/[0.05]
      "
    >
      <div
        className="
          mb-5
          flex
          items-start
          justify-between
          gap-4
        "
      >
        <div>
          <p
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            {label}
          </p>

          <p
            className="
              mt-1
              text-[11px]
              text-[var(--text-soft)]
            "
          >
            Geser untuk menentukan
            persentase progress.
          </p>
        </div>

        <span
          className="
            rounded-full
            bg-[var(--brand-primary-soft)]
            px-3
            py-1.5
            text-xs
            font-bold
            text-[var(--primary)]
          "
        >
          {value}%
        </span>
      </div>

      <div className="space-y-3">
        <div
          className="
            relative
            h-2.5
            overflow-hidden
            rounded-full
            bg-[var(--border-soft)]
          "
        >
          <div
            className="
              absolute
              inset-y-0
              left-0
              rounded-full
              bg-gradient-to-r
              from-[var(--brand-primary)]
              to-[var(--primary)]
              transition-all
              duration-200
            "
            style={{
              width: `${value}%`,
            }}
          />
        </div>

        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(event) =>
            onChange(
              Number(
                event.target.value,
              ),
            )
          }
          aria-label={label}
          className="
            h-2
            w-full
            cursor-pointer
            accent-[var(--primary)]
          "
        />

        <div
          className="
            flex
            justify-between
            text-[10px]
            font-medium
            text-[var(--text-muted)]
          "
        >
          <span>0%</span>
          <span>25%</span>
          <span>50%</span>
          <span>75%</span>
          <span>100%</span>
        </div>
      </div>
    </div>
  );
}

//==========================================================================
// LOCATION STATUS
//==========================================================================

interface LocationStatusProps {
  status: string;
  latitude: number | null;
  longitude: number | null;
}

function LocationStatus({
  status,
  latitude,
  longitude,
}: LocationStatusProps) {
  const valid =
    latitude !== null &&
    longitude !== null;

  return (
    <div
      className={`
        flex
        items-start
        gap-4
        rounded-3xl
        border
        p-4
        transition-all
        duration-300

        ${
          valid
            ? `
              border-[color-mix(in_srgb,var(--success)_25%,transparent)]
              bg-[color-mix(in_srgb,var(--success)_7%,transparent)]
            `
            : `
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
            `
        }
      `}
    >
      <IconWrapper
        icon={MapPin}
        variant={
          valid
            ? "success"
            : "slate"
        }
        size={17}
      />

      <div className="min-w-0 flex-1">
        <div
          className="
            flex
            flex-wrap
            items-center
            gap-2
          "
        >
          <p
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            {status}
          </p>

          {valid && (
            <span
              className="
                rounded-full
                bg-[var(--success)]/[0.10]
                px-2
                py-0.5
                text-[9px]
                font-bold
                text-[var(--success)]
              "
            >
              VERIFIED
            </span>
          )}
        </div>

        {valid && (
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
  );
}
