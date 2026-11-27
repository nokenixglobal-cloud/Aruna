//============================================
// apps/web/components/ui/common/MapPicker.tsx
//============================================

"use client";

import dynamic from "next/dynamic";

// =====================================================
// TYPES
// =====================================================

type MapPickerProps = {
  lat: number;
  lng: number;
  onChange: (
    lat: number,
    lng: number,
  ) => void;
  interactive?: boolean;
};

// =====================================================
// LEAFLET
// =====================================================
//
// Leaflet membutuhkan browser API sehingga
// component tidak boleh dirender saat SSR.
//

const MapLeaflet = dynamic(
  () => import("./MapPickerLeaflet"),
  {
    ssr: false,

    loading: () => (
      <div
        className="
          flex
          min-h-[320px]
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
    ),
  },
);

// =====================================================
// COMPONENT
// =====================================================

export default function MapPicker({
  lat,
  lng,
  onChange,
  interactive = true,
}: MapPickerProps) {
  return (
    <MapLeaflet
      lat={lat}
      lng={lng}
      onChange={onChange}
      interactive={interactive}
    />
  );
}
