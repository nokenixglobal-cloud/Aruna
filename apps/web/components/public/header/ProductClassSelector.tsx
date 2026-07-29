//====================================================================
// D:\aruna\apps\web\components\public\header\ProductClassSelector.tsx
//====================================================================

"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Layers } from "lucide-react";

type ProductClass = {
  id: string;
  code: string;
  name: string;
  is_active?: boolean;
};

export default function ProductClassSelector() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [classes, setClasses] = useState<ProductClass[]>([]);
  const [selectedLabel, setSelectedLabel] = useState<string>("Klasifikasi");

  const triggerRef = useRef<HTMLDivElement>(null);
  const closeTimeout = useRef<NodeJS.Timeout | null>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useEffect(() => setMounted(true), []);

  // posisi popup
  useEffect(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPos({ top: rect.bottom + 8, left: rect.left });
  }, [open]);

  // fetch product class
  useEffect(() => {
    if (!open) return;

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/marketplace/product-classes`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((json) => {
        const raw = Array.isArray(json) ? json : json?.data || [];
        const activeOnly = raw.filter((c: ProductClass) => c.is_active !== false);
        setClasses(activeOnly);
      })
      .catch(() => setClasses([]));
  }, [open]);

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
      <button
        className="group flex items-center gap-2 px-3 py-1.5 rounded-xl
        hover:bg-sky-50 dark:hover:bg-sky-900/20
        transition text-sm font-semibold"
      >
        <Layers
          size={16}
          className="text-sky-600 dark:text-sky-400 group-hover:scale-110 transition"
        />
        <span className="text-gray-800 dark:text-white">{selectedLabel}</span>
        <span className="text-xs text-gray-400 group-hover:text-sky-600 transition">▾</span>
      </button>

      {mounted && open &&
        createPortal(
          <div
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-[999999]"
            onMouseEnter={() => {
              if (closeTimeout.current) clearTimeout(closeTimeout.current);
            }}
            onMouseLeave={() => {
              closeTimeout.current = setTimeout(() => setOpen(false), 120);
            }}
          >
            <div className="absolute left-0 top-0 w-56 max-h-[45vh] overflow-y-auto
              bg-white dark:bg-neutral-900
              text-gray-900 dark:text-white
              border border-gray-300 dark:border-neutral-700
              rounded-xl shadow-2xl py-2">

              <div
                onClick={() => {
                  setSelectedLabel("Klasifikasi");
                  setOpen(false);
                }}
                className="px-4 py-2 text-sm cursor-pointer font-semibold text-sky-600 hover:bg-gray-100 dark:hover:bg-neutral-800"
              >
                📦 Semua Klasifikasi
              </div>

              {classes.length === 0 ? (
                <div className="px-4 py-6 text-sm text-gray-400">
                  Memuat klasifikasi...
                </div>
              ) : (
                classes.map((cls) => (
                  <div
                    key={cls.id}
                    onClick={() => {
                      setSelectedLabel(cls.name);
                      setOpen(false);
                    }}
                    className="px-4 py-2 text-sm cursor-pointer hover:bg-gray-100 dark:hover:bg-neutral-800"
                  >
                    {cls.name}
                  </div>
                ))
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
