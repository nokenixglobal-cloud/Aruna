//=================================================================
// D:\aruna\apps\web\app\employee\components\AttendanceLocation.tsx
//=================================================================

"use client";

import { useState } from "react";
import ActionButton from "@/components/ui/buttons/ActionButton";

type Props = {
  onLocation: (lat: number, lng: number) => void;
};

export default function AttendanceLocation({ onLocation }: Props) {
  const [status, setStatus] = useState("Belum ambil lokasi");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);

  const getLocation = () => {
    if (!navigator.geolocation) {
      setStatus("Browser tidak support GPS");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const latitude = pos.coords.latitude;
        const longitude = pos.coords.longitude;

        setLat(latitude);
        setLng(longitude);
        onLocation(latitude, longitude);
        setStatus("Lokasi berhasil diambil");
      },
      () => setStatus("GPS gagal / ditolak"),
      { enableHighAccuracy: true }
    );
  };

  return (
    <div className="space-y-2">
      <div>
        <div className="text-sm text-muted-foreground">
          Status Lokasi
        </div>
        <div className="font-semibold">{status}</div>
        {lat && lng && (
          <div className="text-xs text-muted-foreground">
            {lat}, {lng}
          </div>
        )}
      </div>

      <ActionButton variant="secondary" onClick={getLocation}>
        Ambil Lokasi
      </ActionButton>
    </div>
  );
}