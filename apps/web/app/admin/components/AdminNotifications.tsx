"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Banknote, Bell, ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { useTheme } from "@/components/ui/theme";
import { useAdminNotifications } from "./AdminNotificationsProvider";

export default function AdminNotifications() {
  const router = useRouter();
  const { mode, palette } = useTheme();
  const { notifications, totalCount, markAsViewed } = useAdminNotifications();
  const isDark = mode === "dark";
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const label = useMemo(() => {
    if (totalCount === 0) return "Tidak ada notifikasi baru";
    if (totalCount === 1) return "1 notifikasi belum dilihat";
    return `${totalCount} notifikasi belum dilihat`;
  }, [totalCount]);

  useEffect(() => {
    if (!open) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const panelBackground = isDark ? "rgba(7,20,29,0.96)" : "rgba(255,255,255,0.98)";
  const textColor = isDark ? "#ffffff" : "#111827";
  const mutedTextColor = isDark ? "rgba(255,255,255,0.55)" : "rgba(17,24,39,0.58)";
  const panelBorderColor = isDark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.10)";

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => {
          if (window.matchMedia("(hover: hover)").matches) {
            setOpen(true);
            return;
          }
          setOpen((value) => !value);
        }}
        aria-label={totalCount ? `Notifikasi, ${totalCount} notifikasi belum dilihat` : "Notifikasi"}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="group relative flex h-9 w-9 items-center justify-center rounded-xl border text-white/80 backdrop-blur-md transition-all duration-200 hover:text-white active:scale-95"
        style={{
          backgroundColor: open ? `${palette.accent}25` : "rgba(255,255,255,0.055)",
          borderColor: open ? `${palette.accent}70` : "rgba(255,255,255,0.10)",
        }}
      >
        <Bell size={17} />
        {totalCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border border-white/80 bg-red-500 px-1 text-[10px] font-bold leading-none text-white shadow-md">
            {totalCount > 99 ? "99+" : totalCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Notifikasi admin"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-full z-[100] w-[min(24rem,calc(100vw-1.5rem))] pt-2"
          >
            <div
              className="overflow-hidden rounded-2xl border shadow-[0_24px_70px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
              style={{ backgroundColor: panelBackground, borderColor: panelBorderColor }}
            >
              <div className="flex items-center justify-between gap-3 border-b px-4 py-3" style={{ borderColor: panelBorderColor }}>
                <div>
                  <p className="text-sm font-bold" style={{ color: textColor }}>Notifikasi</p>
                  <p className="mt-0.5 text-[10px]" style={{ color: mutedTextColor }}>{label}</p>
                </div>
                {totalCount > 0 && (
                  <span className="rounded-full px-2 py-1 text-[10px] font-bold" style={{ color: palette.accent, backgroundColor: `${palette.accent}18` }}>
                    {totalCount > 99 ? "99+" : totalCount}
                  </span>
                )}
              </div>

              <div className="max-h-[360px] overflow-y-auto p-2">
                {totalCount === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: `${palette.accent}15`, color: palette.accent }}>
                      <Bell size={17} />
                    </span>
                    <p className="mt-3 text-xs font-medium" style={{ color: textColor }}>Tidak ada notifikasi baru.</p>
                    <p className="mt-1 text-[10px]" style={{ color: mutedTextColor }}>Daftar akan diperbarui otomatis.</p>
                  </div>
                ) : notifications.map((item) => {
                  const NotificationItemIcon = item.category === "payment_received" ? Banknote : Bell;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={async () => {
                        setOpen(false);
                        await markAsViewed(item.id);
                        router.push(item.href);
                      }}
                      className="group mb-1 flex w-full items-start gap-3 rounded-xl border border-transparent p-3 text-left transition-colors"
                      onMouseEnter={(event) => {
                        event.currentTarget.style.backgroundColor = `${palette.accent}0D`;
                        event.currentTarget.style.borderColor = `${palette.accent}25`;
                      }}
                      onMouseLeave={(event) => {
                        event.currentTarget.style.backgroundColor = "transparent";
                        event.currentTarget.style.borderColor = "transparent";
                      }}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${palette.accent}18`, color: palette.accent }}>
                        <NotificationItemIcon size={14} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold" style={{ color: textColor }}>{item.title}</span>
                        <span className="mt-1 block truncate text-[10px]" style={{ color: mutedTextColor }}>{item.description || "Buka detail"}</span>
                      </span>
                      <ChevronDown size={13} className="mt-1 -rotate-90 shrink-0 opacity-30 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" style={{ color: palette.accent }} />
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
