//==============================================================
// D:\aruna\apps\web\components\public\header\RegionSelector.tsx
//==============================================================

"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MapPin } from "lucide-react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

type Province = { id: string; name: string };
type Regency = { id: string; name: string };

export default function RegionSelector() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [kabPosTop, setKabPosTop] = useState(0);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [regencies, setRegencies] = useState<Regency[]>([]);
  const [activeProv, setActiveProv] = useState<Province | null>(null);
  const [loadingKab, setLoadingKab] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState<string>("Wilayah");

  const triggerRef = useRef<HTMLDivElement>(null);
  const closeTimeout = useRef<NodeJS.Timeout | null>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useEffect(() => setMounted(true), []);

  // Sync dari URL saat reload / share link
  useEffect(() => {
    const nama = searchParams.get("kabupaten_nama");
    if (nama) setSelectedRegion(nama);
  }, [searchParams]);

  useEffect(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPos({ top: rect.bottom + 8, left: rect.left });
  }, [open]);

  // Fetch provinsi
  useEffect(() => {
    if (!open) return;
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/wilayah/provinsi`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => setProvinces(Array.isArray(data) ? data : []))
      .catch(() => setProvinces([]));
  }, [open]);

  const handleProvinceHover = (prov: Province, e: React.MouseEvent<HTMLDivElement>) => {
    if (activeProv?.id === prov.id) return;

    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    setKabPosTop(rect.top);

    setActiveProv(prov);
    setLoadingKab(true);
    setRegencies([]);

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/wilayah/kabupaten?provinsi_id=${prov.id}`, {
      credentials: "include",
    })
      .then(res => res.json())
      .then(data => setRegencies(Array.isArray(data) ? data : []))
      .finally(() => setLoadingKab(false));
  };

  const updateURL = (id: string | null, name: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (id && name) {
      params.set("kabupaten", id);
      params.set("kabupaten_nama", name);
    } else {
      params.delete("kabupaten");
      params.delete("kabupaten_nama");
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div
      ref={triggerRef}
      className="relative z-50"
      onMouseEnter={() => {
        if (closeTimeout.current) clearTimeout(closeTimeout.current);
        setOpen(true);
      }}
      onMouseLeave={() => {
        closeTimeout.current = setTimeout(() => setOpen(false), 120);
      }}
    >
      <button className="group flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition text-sm font-semibold">
        <MapPin size={16} className="text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition" />
        <span className="text-gray-800 dark:text-white">{selectedRegion}</span>
        <span className="text-xs text-gray-400 group-hover:text-emerald-600 transition">▾</span>
      </button>

      {mounted && open &&
        createPortal(
          <div
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-[999999] pointer-events-auto"
            onMouseEnter={() => closeTimeout.current && clearTimeout(closeTimeout.current)}
            onMouseLeave={() => closeTimeout.current = setTimeout(() => setOpen(false), 120)}
          >
            <div className="relative">

              {/* PROVINCE PANEL */}
              <div className="absolute left-0 top-0 w-56 max-h-[45vh] overflow-y-auto bg-white dark:bg-neutral-900 border border-gray-300 dark:border-neutral-700 rounded-xl shadow-2xl py-2">

                {/* RESET */}
                <div
                  onClick={() => {
                    setSelectedRegion("Wilayah");
                    setActiveProv(null);
                    setRegencies([]);
                    updateURL(null, null);
                    setOpen(false);
                  }}
                  className="px-4 py-2 text-sm cursor-pointer font-semibold text-emerald-600 hover:bg-gray-100 dark:hover:bg-neutral-800"
                >
                  🌍 Semua Wilayah
                </div>

                {provinces.map((prov) => (
                  <div
                    key={prov.id}
                    onMouseEnter={(e) => handleProvinceHover(prov, e)}
                    className={`px-4 py-2 text-sm cursor-pointer ${
                      activeProv?.id === prov.id
                        ? "bg-emerald-100 dark:bg-emerald-700/30 text-emerald-700 dark:text-emerald-300"
                        : "hover:bg-gray-100 dark:hover:bg-neutral-800"
                    }`}
                  >
                    {prov.name}
                  </div>
                ))}
              </div>

              {/* REGENCY PANEL */}
              {activeProv && (
                <div
                  style={{ top: kabPosTop - pos.top }}
                  className="absolute left-[220px] w-64 max-h-[45vh] overflow-y-auto bg-white dark:bg-neutral-900 border border-gray-300 dark:border-neutral-700 rounded-xl shadow-2xl py-2"
                >
                  {loadingKab ? (
                    <div className="px-4 py-6 text-sm text-gray-400">Memuat kabupaten...</div>
                  ) : regencies.map((kab) => (
                    <div
                      key={kab.id}
                      onClick={() => {
                        setSelectedRegion(kab.name);
                        updateURL(kab.id, kab.name);
                        setOpen(false);
                      }}
                      className="px-4 py-2 text-sm cursor-pointer hover:bg-gray-100 dark:hover:bg-neutral-800"
                    >
                      {kab.name}
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
