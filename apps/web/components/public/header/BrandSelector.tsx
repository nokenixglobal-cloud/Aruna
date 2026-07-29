//==============================================================
// D:\aruna\apps\web\components\public\header\BrandSelector.tsx
//==============================================================

"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Tag } from "lucide-react";

type Brand = {
  id: string;
  name: string;
  logo_url?: string | null;
};

export default function BrandSelector() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const [selectedBrandName, setSelectedBrandName] = useState("Brand");

  const triggerRef = useRef<HTMLDivElement>(null);
  const closeTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => setMounted(true), []);

  // Sync dari URL
  useEffect(() => {
    const brandId = searchParams.get("brand");
    if (!brandId) {
      setSelectedBrandName("Brand");
      return;
    }
    const found = brands.find((b) => b.id === brandId);
    if (found) setSelectedBrandName(found.name);
  }, [searchParams, brands]);

  // Posisi popup
  useEffect(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPos({ top: rect.bottom + 8, left: rect.left });
  }, [open]);

  // Fetch brand
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/marketplace/brands`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((res) => setBrands(res?.data || []))
      .catch(() => setBrands([]));
  }, []);

  const updateURL = (id: string | null, name: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (id && name) {
      params.set("brand", id);
      params.set("brand_nama", name);
    } else {
      params.delete("brand");
      params.delete("brand_nama");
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
        <Tag size={16} className="text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition" />
        <span className="text-gray-800 dark:text-white">{selectedBrandName}</span>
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
            <div className="w-56 max-h-[45vh] overflow-y-auto bg-white dark:bg-neutral-900 border border-gray-300 dark:border-neutral-700 rounded-xl shadow-2xl py-2">

              {/* RESET */}
              <div
                onClick={() => {
                  setSelectedBrandName("Brand");
                  updateURL(null, null);
                  setOpen(false);
                }}
                className="px-4 py-2 text-sm cursor-pointer font-semibold text-emerald-600 hover:bg-gray-100 dark:hover:bg-neutral-800"
              >
                🏷 Semua Brand
              </div>

              {brands.map((brand) => (
                <div
                  key={brand.id}
                  onClick={() => {
                    setSelectedBrandName(brand.name);
                    updateURL(brand.id, brand.name);
                    setOpen(false);
                  }}
                  className="flex items-center gap-2 px-4 py-2 text-sm cursor-pointer hover:bg-gray-100 dark:hover:bg-neutral-800"
                >
                  {brand.logo_url && (
                    <img
                      src={brand.logo_url}
                      className="h-5 w-5 object-contain rounded-sm bg-white p-0.5"
                    />
                  )}
                  {brand.name}
                </div>
              ))}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
