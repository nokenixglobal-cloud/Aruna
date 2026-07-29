//=====================================================
// D:\aruna\apps\web\components\ui\common\MapPicker.tsx
//=====================================================

"use client";

import dynamic from "next/dynamic";

type Props = {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
};

const MapLeaflet = dynamic(() => import("./MapPickerLeaflet"), {
  ssr: false,
  loading: () => null,
});

export default function MapPicker(props: Props) {
  return <MapLeaflet {...props} />;
}
