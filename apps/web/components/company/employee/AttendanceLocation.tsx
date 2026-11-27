//=================================================================
// apps/web/components/company/employee/AttendanceLocation.tsx
//=================================================================

"use client";

import {
  CheckCircle2,
  LocateFixed,
  MapPin,
  ShieldAlert,
} from "lucide-react";
import { useState } from "react";

import ActionButton from "@/components/ui/buttons/ActionButton";

type Props = {
  onLocation: (lat: number, lng: number) => void;
};

type LocationStatus =
  | "idle"
  | "success"
  | "error";

export default function AttendanceLocation({
  onLocation,
}: Props) {
  const [status, setStatus] =
    useState<LocationStatus>("idle");

  const [message, setMessage] =
    useState("Belum mengambil lokasi");

  const [lat, setLat] =
    useState<number | null>(null);

  const [lng, setLng] =
    useState<number | null>(null);

  const [loading, setLoading] =
    useState(false);

  // =====================================================
  // GET LOCATION
  // =====================================================

  const getLocation = () => {
    if (!navigator.geolocation) {
      setStatus("error");
      setMessage(
        "Browser tidak mendukung GPS.",
      );
      return;
    }

    setLoading(true);
    setStatus("idle");
    setMessage(
      "Mengambil lokasi Anda...",
    );

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude =
          position.coords.latitude;

        const longitude =
          position.coords.longitude;

        setLat(latitude);
        setLng(longitude);

        onLocation(
          latitude,
          longitude,
        );

        setStatus("success");
        setMessage(
          "Lokasi berhasil diambil.",
        );

        setLoading(false);
      },

      (error) => {
        setLoading(false);
        setStatus("error");

        switch (error.code) {
          case error.PERMISSION_DENIED:
            setMessage(
              "Akses lokasi ditolak. Izinkan GPS pada browser.",
            );
            break;

          case error.POSITION_UNAVAILABLE:
            setMessage(
              "Lokasi tidak tersedia.",
            );
            break;

          case error.TIMEOUT:
            setMessage(
              "Pengambilan lokasi terlalu lama.",
            );
            break;

          default:
            setMessage(
              "Gagal mengambil lokasi.",
            );
        }
      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  };

  const hasLocation =
    lat !== null &&
    lng !== null;

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      className="
        w-full
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        transition-all
        duration-300
      "
    >

      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          flex
          items-center
          gap-3
          border-b
          border-[var(--border-soft)]
          px-4
          py-3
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
            bg-[var(--brand-primary-soft)]
            text-[var(--brand-primary)]
          "
        >
          <MapPin size={17} />
        </div>

        <div>
          <p
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Lokasi Kehadiran
          </p>

          <p
            className="
              mt-0.5
              text-[11px]
              text-[var(--text-soft)]
            "
          >
            Gunakan GPS untuk mencatat lokasi
            kehadiran Anda.
          </p>
        </div>

      </div>


      {/* =================================================
          CONTENT
      ================================================= */}

      <div className="space-y-4 p-4">

        {/* STATUS */}

        <div
          className="
            flex
            items-start
            gap-3
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-3
          "
        >

          <div
            className={`
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-full
              ${
                status === "success"
                  ? "bg-[var(--brand-primary-soft)] text-[var(--success)]"
                  : status === "error"
                    ? "bg-[var(--danger)]/10 text-[var(--danger)]"
                    : "bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"
              }
            `}
          >

            {status === "success" ? (
              <CheckCircle2 size={16} />
            ) : status === "error" ? (
              <ShieldAlert size={16} />
            ) : (
              <LocateFixed size={16} />
            )}

          </div>


          <div className="min-w-0">

            <p
              className="
                text-[10px]
                font-bold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              Status Lokasi
            </p>

            <p
              className={`
                mt-1
                text-sm
                font-semibold
                ${
                  status === "success"
                    ? "text-[var(--success)]"
                    : status === "error"
                      ? "text-[var(--danger)]"
                      : "text-[var(--fg)]"
                }
              `}
            >
              {message}
            </p>

          </div>

        </div>


        {/* COORDINATES */}

        {hasLocation && (
          <div
            className="
              grid
              grid-cols-2
              gap-3
            "
          >

            <div
              className="
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-3
                py-2.5
              "
            >

              <p
                className="
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.14em]
                  text-[var(--text-soft)]
                "
              >
                Latitude
              </p>

              <p
                className="
                  mt-1
                  break-all
                  font-mono
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {lat}
              </p>

            </div>


            <div
              className="
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-3
                py-2.5
              "
            >

              <p
                className="
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.14em]
                  text-[var(--text-soft)]
                "
              >
                Longitude
              </p>

              <p
                className="
                  mt-1
                  break-all
                  font-mono
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {lng}
              </p>

            </div>

          </div>
        )}


        {/* ACTION */}

        <ActionButton
          variant="secondary"
          onClick={getLocation}
          loading={loading}
          className="
            w-full
          "
        >
          <span
            className="
              flex
              items-center
              justify-center
              gap-2
            "
          >
            <LocateFixed size={15} />

            {loading
              ? "Mengambil Lokasi..."
              : hasLocation
                ? "Ambil Ulang Lokasi"
                : "Ambil Lokasi"}
          </span>
        </ActionButton>

      </div>

    </div>
  );
}