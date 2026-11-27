"use client";

import { useEffect, useRef, useState } from "react";

type Coordinates = { lat: number; lng: number };
type LatLng = { lat: () => number; lng: () => number };
type GoogleMapEvent = { latLng?: LatLng | null };
type GoogleMapsListener = { remove: () => void };
type GoogleMapInstance = {
  addListener: (name: string, handler: (event: GoogleMapEvent) => void) => GoogleMapsListener;
  setCenter: (coordinates: Coordinates) => void;
};
type GoogleMarkerInstance = {
  setPosition: (coordinates: Coordinates) => void;
  addListener: (name: string, handler: () => void) => GoogleMapsListener;
  getPosition: () => LatLng | null;
};
type GoogleMapsApi = {
  maps: {
    Map: new (element: HTMLElement, options: Record<string, unknown>) => GoogleMapInstance;
    Marker: new (options: Record<string, unknown>) => GoogleMarkerInstance;
  };
};

declare global {
  interface Window {
    google?: GoogleMapsApi;
  }
}

type GoogleMapPickerProps = {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
  markerTitle?: string;
  ariaLabel?: string;
};

type MapLoadState = "loading" | "ready" | "error";

const DEFAULT_CENTER: Coordinates = { lat: -2.5489, lng: 118.0149 };
const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ?? "";

let googleMapsLoader: Promise<GoogleMapsApi> | null = null;

function loadGoogleMaps(apiKey: string): Promise<GoogleMapsApi> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps hanya tersedia di browser."));
  }

  if (window.google?.maps) return Promise.resolve(window.google);
  if (googleMapsLoader) return googleMapsLoader;

  googleMapsLoader = new Promise<GoogleMapsApi>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>("script[data-aruna-google-maps]");
    const script = existingScript ?? document.createElement("script");
    let timeout: ReturnType<typeof setTimeout> | undefined;

    const cleanup = () => {
      if (timeout) clearTimeout(timeout);
      script.removeEventListener("load", handleLoad);
      script.removeEventListener("error", handleError);
    };

    const handleLoad = () => {
      cleanup();
      if (window.google?.maps) resolve(window.google);
      else reject(new Error("Google Maps API tidak tersedia setelah script dimuat."));
    };

    const handleError = () => {
      cleanup();
      reject(new Error("Google Maps gagal dimuat. Periksa API key, billing, dan pembatasan domain."));
    };

    script.addEventListener("load", handleLoad, { once: true });
    script.addEventListener("error", handleError, { once: true });
    timeout = setTimeout(() => {
      cleanup();
      reject(new Error("Google Maps terlalu lama dimuat."));
    }, 20000);

    if (!existingScript) {
      script.dataset.arunaGoogleMaps = "true";
      script.async = true;
      script.defer = true;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`;
      document.head.appendChild(script);
    }
  }).catch((error: unknown) => {
    googleMapsLoader = null;
    throw error;
  });

  return googleMapsLoader;
}

export default function GoogleMapPicker({ lat, lng, onChange, markerTitle = "Titik pickup unit usaha", ariaLabel = "Pilih titik pickup pada Google Maps" }: GoogleMapPickerProps) {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<GoogleMapInstance | null>(null);
  const markerInstance = useRef<GoogleMarkerInstance | null>(null);
  const listeners = useRef<GoogleMapsListener[]>([]);
  const onChangeRef = useRef(onChange);
  const [loadState, setLoadState] = useState<MapLoadState>(GOOGLE_MAPS_API_KEY ? "loading" : "error");
  const [errorMessage, setErrorMessage] = useState(
    GOOGLE_MAPS_API_KEY
      ? "Memuat Google Maps..."
      : "Google Maps belum dikonfigurasi. Tambahkan NEXT_PUBLIC_GOOGLE_MAPS_API_KEY pada environment web.",
  );

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!GOOGLE_MAPS_API_KEY || !mapElement.current) return;
    let mounted = true;

    void loadGoogleMaps(GOOGLE_MAPS_API_KEY)
      .then((google) => {
        if (!mounted || !mapElement.current) return;

        const hasCoordinates = Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0);
        const center = hasCoordinates ? { lat, lng } : DEFAULT_CENTER;
        const map = new google.maps.Map(mapElement.current, {
          center,
          zoom: hasCoordinates ? 15 : 5,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
          clickableIcons: false,
          gestureHandling: "cooperative",
        });
        const marker = new google.maps.Marker({
          map,
          position: center,
          draggable: true,
          title: markerTitle,
        });

        listeners.current = [
          map.addListener("click", (event) => {
            const point = event.latLng;
            if (!point) return;
            const next = { lat: point.lat(), lng: point.lng() };
            marker.setPosition(next);
            onChangeRef.current(next.lat, next.lng);
          }),
          marker.addListener("dragend", () => {
            const point = marker.getPosition();
            if (point) onChangeRef.current(point.lat(), point.lng());
          }),
        ];

        mapInstance.current = map;
        markerInstance.current = marker;
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (!mounted) return;
        setErrorMessage(error instanceof Error ? error.message : "Google Maps gagal dimuat.");
        setLoadState("error");
      });

    return () => {
      mounted = false;
      listeners.current.forEach((listener) => listener.remove());
      listeners.current = [];
      mapInstance.current = null;
      markerInstance.current = null;
    };
    // Initialize once after the Google Maps API is ready. Coordinate updates
    // are synchronized separately below so they do not recreate the map.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) return;
    const coordinates = { lat, lng };
    mapInstance.current?.setCenter(coordinates);
    markerInstance.current?.setPosition(coordinates);
  }, [lat, lng]);

  return (
    <div className="relative isolate z-0 w-full overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] shadow-[0_18px_50px_rgba(0,0,0,0.10)]">
      <div
        ref={mapElement}
        aria-label={ariaLabel}
        className="h-[300px] w-full"
      />

      {loadState !== "ready" && (
        <div className="absolute inset-0 flex items-center justify-center bg-[var(--surface-soft)]/95 px-6 text-center">
          <div className="max-w-md">
            {loadState === "loading" && <span className="mx-auto mb-3 block h-6 w-6 animate-spin rounded-full border-2 border-[var(--border-soft)] border-t-[var(--brand-primary)]" />}
            <p className="text-sm font-semibold text-[var(--fg)]">
              {loadState === "loading" ? "Memuat Google Maps..." : "Google Maps belum tersedia"}
            </p>
            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{errorMessage}</p>
          </div>
        </div>
      )}

      {loadState === "ready" && (
        <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)]/90 px-3 py-2 text-[10px] font-medium text-[var(--text-soft)] shadow-lg backdrop-blur-xl">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--brand-primary)] shadow-[0_0_10px_var(--brand-primary)]" />
          Klik peta atau geser pin untuk memilih lokasi
        </div>
      )}
    </div>
  );
}
