//===================================================
// apps\web\components\ui\common\MapPickerLeaflet.tsx
//===================================================

"use client";

import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";

import {
  useEffect,
  useState,
} from "react";

/* =====================================================
   TYPES
===================================================== */

type Props = {
  lat: number;
  lng: number;
  onChange: (
    lat: number,
    lng: number,
  ) => void;
  interactive?: boolean;
};

/* =====================================================
   LOCATION PICKER
===================================================== */

function LocationPicker({ onChange }: {
  onChange: (
    lat: number,
    lng: number,
  ) => void;
}) {
  useMapEvents({
    click(event) {
      onChange(
        event.latlng.lat,
        event.latlng.lng,
      );
    },
  });

  return null;
}

/* =====================================================
   MAP VIEW SYNC
===================================================== */

function MapViewSync({
  lat,
  lng,
}: {
  lat: number;
  lng: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      map.setView([lat, lng], map.getZoom(), { animate: true });
    }
  }, [
    lat,
    lng,
    map,
  ]);

  return null;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function MapPickerLeaflet({
  lat,
  lng,
  onChange,
  interactive = true,
}: Props) {

  const [icon, setIcon] =
    useState<any>(null);

  /* ===================================================
     LOAD LEAFLET ICON
  =================================================== */

  useEffect(() => {
    let mounted = true;

    import("leaflet")
      .then((L) => {
        if (!mounted) return;

        const markerIcon =
          new L.Icon({
            iconUrl:
              "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

            iconRetinaUrl:
              "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

            shadowUrl:
              "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",

            iconSize: [
              25,
              41,
            ],

            iconAnchor: [
              12,
              41,
            ],

            popupAnchor: [
              1,
              -34,
            ],

            shadowSize: [
              41,
              41,
            ],
          });

        setIcon(
          markerIcon,
        );
      })
      .catch(() => {
        if (mounted) {
          setIcon(null);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  /* ===================================================
     WAIT FOR LEAFLET
  =================================================== */

  if (!icon) {
    return (
      <div
        className="
          flex
          h-[300px]
          w-full
          items-center
          justify-center
          overflow-hidden
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          text-sm
          text-[var(--text-soft)]
        "
      >
        Memuat peta...
      </div>
    );
  }

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      className="
        group
        relative
        isolate
        z-0
        w-full
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface)]
        shadow-[0_18px_50px_rgba(0,0,0,0.10)]
        transition-all
        duration-300
        hover:border-[var(--brand-primary)]
        hover:shadow-[0_20px_60px_rgba(0,0,0,0.14)]
      "
    >

      {/* =================================================
          THEME ACCENT
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          inset-x-0
          top-0
          z-[500]
          h-px
          bg-gradient-to-r
          from-transparent
          via-[var(--brand-primary)]
          to-transparent
          opacity-70
        "
      />

      {/* =================================================
          MAP
      ================================================= */}

      <MapContainer
        center={[
          lat,
          lng,
        ]}
        zoom={13}
        scrollWheelZoom={interactive}
        className="
          h-[300px]
          w-full
          bg-[var(--surface-soft)]
        "
      >

        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapViewSync lat={lat} lng={lng} />

        {interactive && <LocationPicker onChange={onChange} />}

        <Marker
          position={[
            lat,
            lng,
          ]}
          icon={icon}
        />

      </MapContainer>

      {/* =================================================
          MAP INFO
      ================================================= */}

      <div
        className="
          absolute
          bottom-3
          left-3
          z-[500]
          flex
          items-center
          gap-2
          rounded-xl
          border
          border-[var(--border-soft)]
          bg-[var(--card)]/90
          px-3
          py-2
          text-[10px]
          font-medium
          text-[var(--text-soft)]
          shadow-lg
          backdrop-blur-xl
        "
      >

        <span
          className="
            h-2
            w-2
            shrink-0
            rounded-full
            bg-[var(--brand-primary)]
            shadow-[0_0_10px_var(--brand-primary)]
          "
        />

        {interactive ? "Klik peta untuk memilih lokasi" : "Titik lokasi yang dikirim pemohon"}

      </div>

    </div>
  );
}
