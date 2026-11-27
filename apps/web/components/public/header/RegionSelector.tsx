//=====================================================
// apps/web/components/public/header/RegionSelector.tsx
//=====================================================

"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronDown,
  Loader2,
  MapPin,
  MapPinned,
} from "lucide-react";
import {
  useRouter,
  useSearchParams,
  usePathname,
} from "next/navigation";

/* =====================================================
   TYPES
===================================================== */

type Province = {
  id: string;
  name: string;
};

type Regency = {
  id: string;
  name: string;
};

/* =====================================================
   COMPONENT
===================================================== */

export default function RegionSelector() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /* ===================================================
     STATE
  =================================================== */

  const [open, setOpen] =
    useState(false);

  const [mounted, setMounted] =
    useState(false);

  const [provinces, setProvinces] =
    useState<Province[]>([]);

  const [regencies, setRegencies] =
    useState<Regency[]>([]);

  const [activeProv, setActiveProv] =
    useState<Province | null>(null);

  const [loadingProvince, setLoadingProvince] =
    useState(false);

  const [loadingKab, setLoadingKab] =
    useState(false);

  const [selectedRegion, setSelectedRegion] =
    useState("Wilayah");

  const [pos, setPos] =
    useState({
      top: 0,
      left: 0,
    });

  const [kabPosTop, setKabPosTop] =
    useState(0);

  /* ===================================================
     REFS
  =================================================== */

  const triggerRef =
    useRef<HTMLDivElement>(null);

  const closeTimeout =
    useRef<ReturnType<typeof setTimeout> | null>(
      null,
    );

  /* ===================================================
     MOUNT
  =================================================== */

  useEffect(() => {
    setMounted(true);

    return () => {
      if (closeTimeout.current) {
        clearTimeout(
          closeTimeout.current,
        );
      }
    };
  }, []);

  /* ===================================================
     SYNC REGION FROM URL
  =================================================== */

  useEffect(() => {
    const nama = searchParams.get("kabupaten_nama") || searchParams.get("provinsi_nama");

    setSelectedRegion(
      nama || "Wilayah",
    );
  }, [searchParams]);

  /* ===================================================
     POSITION DROPDOWN
  =================================================== */

  useEffect(() => {
    if (
      !open ||
      !triggerRef.current
    ) {
      return;
    }

    const updatePosition = () => {
      if (!triggerRef.current) {
        return;
      }

      const rect =
        triggerRef.current.getBoundingClientRect();

      setPos({
        top:
          rect.bottom + 8,
        left:
          rect.left,
      });
    };

    updatePosition();

    window.addEventListener(
      "scroll",
      updatePosition,
      true,
    );

    window.addEventListener(
      "resize",
      updatePosition,
    );

    return () => {
      window.removeEventListener(
        "scroll",
        updatePosition,
        true,
      );

      window.removeEventListener(
        "resize",
        updatePosition,
      );
    };
  }, [open]);

  /* ===================================================
     LOAD PROVINCES
  =================================================== */

  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelled = false;

    const loadProvinces =
      async () => {
        try {
          setLoadingProvince(true);

          const response =
            await fetch(
              `${process.env.NEXT_PUBLIC_API_URL}/wilayah/provinsi`,
              {
                credentials:
                  "include",
                cache:
                  "no-store",
              },
            );

          if (!response.ok) {
            throw new Error(
              "Gagal mengambil data provinsi.",
            );
          }

          const data =
            await response.json();

          if (!cancelled) {
            setProvinces(
              Array.isArray(data)
                ? data
                : [],
            );
          }
        } catch {
          if (!cancelled) {
            setProvinces([]);
          }
        } finally {
          if (!cancelled) {
            setLoadingProvince(false);
          }
        }
      };

    loadProvinces();

    return () => {
      cancelled = true;
    };
  }, [open]);

  /* ===================================================
     LOAD REGENCIES
  =================================================== */

  const handleProvinceHover = (
    prov: Province,
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    if (
      activeProv?.id === prov.id
    ) {
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    setKabPosTop(
      rect.top,
    );

    setActiveProv(prov);
    setLoadingKab(true);
    setRegencies([]);

    let cancelled = false;

    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/wilayah/kabupaten?provinsi_id=${encodeURIComponent(
        prov.id,
      )}`,
      {
        credentials:
          "include",
        cache:
          "no-store",
      },
    )
      .then(
        async (response) => {
          if (!response.ok) {
            throw new Error(
              "Gagal mengambil data kabupaten.",
            );
          }

          return response.json();
        },
      )
      .then((data) => {
        if (cancelled) {
          return;
        }

        setRegencies(
          Array.isArray(data)
            ? data
            : [],
        );
      })
      .catch(() => {
        if (!cancelled) {
          setRegencies([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingKab(false);
        }
      });

    return () => {
      cancelled = true;
    };
  };

  /* ===================================================
     URL
  =================================================== */

  const updateURL = (province: Province | null, regency: Regency | null = null) => {
    const params =
      new URLSearchParams(
        searchParams.toString(),
      );

    if (province) {
      params.set("provinsi", province.id);
      params.set("provinsi_nama", province.name);
    } else {
      params.delete("provinsi");
      params.delete("provinsi_nama");
    }

    if (regency) {
      params.set("kabupaten", regency.id);
      params.set("kabupaten_nama", regency.name);
    } else {
      params.delete("kabupaten");
      params.delete("kabupaten_nama");
    }

    const query = params.toString();
    const isProductContext = pathname === "/products" || (pathname === "/search" && Boolean(searchParams.get("q")));
    const hasSelection = Boolean(province);
    const targetPath = isProductContext || !hasSelection ? pathname : "/products";

    router.push(
      query
        ? `${targetPath}?${query}`
        : targetPath,
    );
  };

  /* ===================================================
     OPEN / CLOSE
  =================================================== */

  const openMenu = () => {
    if (
      closeTimeout.current
    ) {
      clearTimeout(
        closeTimeout.current,
      );
    }

    setOpen(true);
  };

  const closeMenu = () => {
    if (
      closeTimeout.current
    ) {
      clearTimeout(
        closeTimeout.current,
      );
    }

    closeTimeout.current =
      setTimeout(() => {
        setOpen(false);
      }, 150);
  };

  /* ===================================================
     RESET
  =================================================== */

  const handleReset = () => {
    setSelectedRegion(
      "Wilayah",
    );

    setActiveProv(null);
    setRegencies([]);

    updateURL(null);

    setOpen(false);
  };

  /* ===================================================
     SELECT REGENCY
  =================================================== */

  const handleSelectRegency = (
    kab: Regency,
  ) => {
    setSelectedRegion(
      kab.name,
    );

    updateURL(activeProv, kab);

    setOpen(false);
    setActiveProv(null);
    setRegencies([]);
  };

  const handleSelectProvince = (province: Province) => {
    setSelectedRegion(province.name);
    updateURL(province);
    setOpen(false);
    setActiveProv(null);
    setRegencies([]);
  };

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      ref={triggerRef}
      className="relative z-50"
      onMouseEnter={openMenu}
      onMouseLeave={closeMenu}
    >
      {/* =================================================
          TRIGGER
      ================================================= */}

      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        className="
          group
          flex
          items-center
          gap-2
          rounded-xl
          px-3
          py-1.5
          text-sm
          font-semibold
          text-[var(--fg)]
          transition-all
          duration-200
          hover:bg-[var(--brand-primary-soft)]
          hover:text-[var(--brand-primary)]
          focus:outline-none
          focus-visible:ring-2
          focus-visible:ring-[var(--primary)]
          focus-visible:ring-offset-2
          focus-visible:ring-offset-[var(--bg)]
        "
      >
        <MapPin
          size={16}
          className="
            shrink-0
            text-[var(--primary)]
            transition-transform
            duration-200
            group-hover:scale-110
          "
        />

        <span className="max-w-[150px] truncate">
          {selectedRegion}
        </span>

        <ChevronDown
          size={14}
          className={`
            shrink-0
            text-[var(--text-soft)]
            transition-transform
            duration-200
            ${
              open
                ? "rotate-180"
                : ""
            }
          `}
        />
      </button>

      {/* =================================================
          PORTAL
      ================================================= */}

      {mounted &&
        open &&
        createPortal(
          <div
            style={{
              top: pos.top,
              left: pos.left,
            }}
            className="
              fixed
              z-[999999]
              pointer-events-auto
            "
            onMouseEnter={() => {
              if (
                closeTimeout.current
              ) {
                clearTimeout(
                  closeTimeout.current,
                );
              }
            }}
            onMouseLeave={
              closeMenu
            }
          >
            <div
              className="
                relative
                flex
                items-start
                gap-0
              "
            >
              {/* =================================================
                  PROVINCE PANEL
              ================================================= */}

              <div
                className="
                  w-60
                  overflow-hidden
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--card)]
                  shadow-[0_24px_70px_rgba(0,0,0,0.20)]
                  backdrop-blur-2xl
                "
              >
                {/* Header */}

                <div
                  className="
                    flex
                    items-center
                    gap-2
                    border-b
                    border-[var(--border-soft)]
                    px-4
                    py-3
                  "
                >
                  <MapPinned
                    size={15}
                    className="text-[var(--primary)]"
                  />

                  <div>
                    <p
                      className="
                        text-xs
                        font-bold
                        text-[var(--fg)]
                      "
                    >
                      Pilih Wilayah
                    </p>

                    <p
                      className="
                        mt-0.5
                        text-[10px]
                        text-[var(--text-soft)]
                      "
                    >
                      Klik provinsi atau arahkan untuk kota
                    </p>
                  </div>
                </div>

                {/* List */}

                <div
                  className="
                    max-h-[45vh]
                    overflow-y-auto
                    p-2
                  "
                >
                  {/* RESET */}

                  <button
                    type="button"
                    onClick={
                      handleReset
                    }
                    className="
                      mb-1
                      flex
                      w-full
                      items-center
                      gap-3
                      rounded-xl
                      px-3
                      py-2.5
                      text-left
                      text-sm
                      font-semibold
                      text-[var(--primary)]
                      transition-colors
                      hover:bg-[var(--brand-primary-soft)]
                    "
                  >
                    <span
                      className="
                        flex
                        h-7
                        w-7
                        shrink-0
                        items-center
                        justify-center
                        rounded-lg
                        bg-[var(--brand-primary-soft)]
                      "
                    >
                      🌍
                    </span>

                    Semua Wilayah
                  </button>

                  {/* LOADING */}

                  {loadingProvince ? (
                    <div
                      className="
                        flex
                        items-center
                        justify-center
                        gap-2
                        px-4
                        py-8
                        text-xs
                        text-[var(--text-soft)]
                      "
                    >
                      <Loader2
                        size={14}
                        className="animate-spin text-[var(--primary)]"
                      />

                      Memuat provinsi...
                    </div>
                  ) : provinces.length ===
                    0 ? (
                    <div
                      className="
                        px-4
                        py-8
                        text-center
                        text-xs
                        text-[var(--text-soft)]
                      "
                    >
                      Data provinsi
                      tidak tersedia.
                    </div>
                  ) : (
                    provinces.map(
                      (prov) => {
                        const active =
                          activeProv?.id ===
                          prov.id;
                        const selected = searchParams.get("provinsi") === prov.id;

                        return (
                          <button
                            type="button"
                            key={
                              prov.id
                            }
                            onMouseEnter={(
                              e,
                            ) =>
                              handleProvinceHover(
                                prov,
                                e,
                              )
                            }
                            onClick={() => handleSelectProvince(prov)}
                            className={`
                              flex
                              w-full
                              items-center
                              justify-between
                              rounded-xl
                              px-3
                              py-2.5
                              text-left
                              text-sm
                              transition-all
                              duration-150
                              ${
                                active || selected
                                  ? "bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"
                                  : "text-[var(--fg)] hover:bg-[var(--surface-soft)] hover:text-[var(--brand-primary)]"
                              }
                            `}
                          >
                            <span className="truncate">
                              {
                                prov.name
                              }
                            </span>

                            {active && (
                              <ChevronDown
                                size={
                                  14
                                }
                                className="
                                  -rotate-90
                                  shrink-0
                                  text-[var(--primary)]
                                "
                              />
                            )}
                          </button>
                        );
                      },
                    )
                  )}
                </div>
              </div>

              {/* =================================================
                  REGENCY PANEL
              ================================================= */}

              {activeProv && (
                <div
                  style={{
                    marginTop:
                      Math.max(
                        0,
                        kabPosTop -
                          pos.top,
                      ),
                  }}
                  className="
                    w-72
                    self-start
                    overflow-hidden
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--card)]
                    shadow-[0_24px_70px_rgba(0,0,0,0.20)]
                    backdrop-blur-2xl
                  "
                >
                  {/* Header */}

                  <div
                    className="
                      border-b
                      border-[var(--border-soft)]
                      px-4
                      py-3
                    "
                  >
                    <p
                      className="
                        text-xs
                        font-bold
                        text-[var(--fg)]
                      "
                    >
                      {activeProv.name}
                    </p>

                    <p
                      className="
                        mt-0.5
                        text-[10px]
                        text-[var(--text-soft)]
                      "
                    >
                      Pilih kabupaten /
                      kota
                    </p>
                  </div>

                  {/* List */}

                  <div
                    className="
                      max-h-[45vh]
                      overflow-y-auto
                      p-2
                    "
                  >
                    {loadingKab ? (
                      <div
                        className="
                          flex
                          items-center
                          justify-center
                          gap-2
                          px-4
                          py-8
                          text-xs
                          text-[var(--text-soft)]
                        "
                      >
                        <Loader2
                          size={14}
                          className="
                            animate-spin
                            text-[var(--primary)]
                          "
                        />

                        Memuat
                        kabupaten...
                      </div>
                    ) : regencies.length ===
                      0 ? (
                      <div
                        className="
                          px-4
                          py-8
                          text-center
                          text-xs
                          text-[var(--text-soft)]
                        "
                      >
                        Kabupaten /
                        kota tidak
                        tersedia.
                      </div>
                    ) : (
                      regencies.map(
                        (kab) => (
                          <button
                            type="button"
                            key={
                              kab.id
                            }
                            onClick={() =>
                              handleSelectRegency(
                                kab,
                              )
                            }
                            className="
                              flex
                              w-full
                              items-center
                              rounded-xl
                              px-3
                              py-2.5
                              text-left
                              text-sm
                              text-[var(--fg)]
                              transition-all
                              duration-150
                              hover:bg-[var(--brand-primary-soft)]
                              hover:text-[var(--brand-primary)]
                            "
                          >
                            {
                              kab.name
                            }
                          </button>
                        ),
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
