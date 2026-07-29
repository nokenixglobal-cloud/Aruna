//=========================================
// D:\aruna\apps\web\components\Sidebar.tsx
//=========================================

"use client";

import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Building2,
  Layers,
  Settings,
  X,
  ShieldCheck,
  Wallet,
  FileText,
  Users2,
  Rocket,
  Boxes,        
  PackageCheck, 
  ShoppingCart, 
  Factory,
  FileSignature,
  Utensils,
  Pill,
  Truck,
  DollarSign,
  GraduationCap,
  Sprout,      
} from "lucide-react";

import { useRouter } from "next/navigation";
import { useDashboardMode } from "@/app/dashboard/DashboardModeContext";
import { BIDANG_USAHA_MASTER } from "@/constants/bidangUsaha";

// ======================================================
// [1] MAP MASTER BIDANG USAHA (TETAP)
// ======================================================
const BIDANG_MAP: Record<number, (typeof BIDANG_USAHA_MASTER)[number]> =
  Object.fromEntries(BIDANG_USAHA_MASTER.map((b) => [b.id, b]));

export default function Sidebar({
  isOpen,
  onClose,
  user,
  company,
  units = [],
}: {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  company: any;
  units: any[];
}) {

  const router = useRouter();
  const { isAdminMode } = useDashboardMode();
  const roles: string[] = user?.roles || [];
  const hasRole = (role: string) => roles.includes(role);

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
  
    const normalizedCompany = company ?? null;    
    
  // ===============================
  // DYNAMIC MENU FROM BACKEND
  // ===============================
  const [menuTree, setMenuTree] = useState<any[]>([]);

  useEffect(() => {
    fetch(`${API}/menus/sidebar`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((json) => {
        const data = json?.data ?? json;

        const allowedUnitIds = units.map((u: any) => u.id);

  const companyType =
    normalizedCompany?.company_type?.toUpperCase();

  const filtered = (data || []).filter((menu: any) => {

    // ✅ SUPER ADMIN → jangan filter apa pun
    if (isAdminMode) return true;

    // filter unit
    if (menu.unit_id && !allowedUnitIds.includes(menu.unit_id)) {
      return false;
    }

    // kalau menu global → tampil
    if (!menu.company_type_kode) return true;

    if (!companyType) return false;

    return menu.company_type_kode === companyType;
  });

        setMenuTree(filtered);
      })
      .catch(() => setMenuTree([]));
  }, [units]);

  if (!isOpen) return null;

  const hover = "hover:bg-gray-100 dark:hover:bg-slate-800/60";

  // ===============================
  // BASE MENU → ICON MAP
  // ===============================
  const baseMenuIcons: Record<string, any> = {
    "Dashboard": LayoutDashboard,
    "Aset & Fasilitas": Building2,
    "HR & Payroll": Users2,
    "Keuangan": Wallet,
    "Laporan": FileText,
    "Pengaturan": Settings,
  };


  // ===============================
  // MODULE → ICON MAP (TARUH DI SINI)
  // ===============================
  const moduleIcons: Record<string, any> = {
    "perdagangan-retail": ShoppingCart,
    "apotik": Pill,
    "cafe-resto": Utensils,
    "finance": DollarSign,
    "hospitality": Building2,
    "jasa-produksi": Factory,
    "kesehatan": ShieldCheck,
    "konstruksi": Layers,
    "kreatif": Rocket,
    "logistik": Truck,
    "organisasi": Building2,
    "rental-service": PackageCheck,
    "anggota-shu": Users2,
    "pendidikan": GraduationCap,
    "pertanian": Sprout,    
  };

  // ======================================================
  // [2] NAVIGATION HANDLER (TETAP)
  // ======================================================
  const go = (href: string, unitId?: string) => {
    if (unitId) {
      localStorage.setItem("activeUnitId", unitId);
    } else {
      localStorage.removeItem("activeUnitId");
    }

    onClose();
    router.push(href);
  };

  // ======================================================
  // [3] NORMALISASI DATA COMPANY (KRUSIAL)
  // - Aman untuk schema public & company.*
  // ======================================================
  const isSellerOnly =
    hasRole("SELLER") && !normalizedCompany?.id;

  const canAccessCompanyMenu =
    hasRole("OWNER") || hasRole("SUPER_ADMIN");
  // ======================================================
  // [4] NORMALISASI DATA UNIT USAHA (FINAL)
  //  - memastikan struktur bidang_usaha dari backend terbaca
  // ======================================================
  const normalizedUnits = Array.isArray(units)
    ? units.map((u) => {
        const bidangArray = Array.isArray(u?.bidang_usaha)
          ? u.bidang_usaha
          : [];

        // ambil bidang pertama saja untuk sidebar
        const firstBidang =
          bidangArray.length > 0
            ? {
                id: bidangArray[0].id,
                nama: bidangArray[0].nama,
                kode: bidangArray[0].kode,
              }
            : null;

        return {
          id: u.id,
          nama_unit: u.nama_unit || u.name,
          bidang: firstBidang,
        };
      })
    : [];

  // ======================================================
  // [5] BRAND IDENTITY (ADMIN vs USER)
  // ======================================================
  const APP_NAME = "PT. Aruna Nokenix Global";

  const BASE_URL = API.replace("/api", "");

  const displayLogo = isAdminMode
    ? "/company/logo-app.png"
    : normalizedCompany?.company_logo
    ? `${BASE_URL}/uploads/company-logo/${normalizedCompany.company_logo}`
    : "/company/logo-app.png";

  const displayName = isAdminMode
    ? APP_NAME
    : normalizedCompany?.company_name || "Dashboard";

  // ======================================================
  // [6] BIDANG USAHA (ADMIN vs USER) — DIPERKUAT
  // ======================================================
  type SidebarBidangItem = {
    key: string | number;
    label: string;
    href: string;
    Icon?: any;
    unitId?: string;
  };

  const bidangItems: SidebarBidangItem[] = isAdminMode
    ? BIDANG_USAHA_MASTER.map((b) => ({
        key: b.kode,
        label: b.name,
        href: `/dashboard/master/${b.kode}`,
        Icon: b.sidebarIcon,
      }))
    : normalizedUnits
        .filter((u) => u.id && u.bidang)
        .map((u) => {
          const bidang = u.bidang;
          return {
            key: u.id,
            label: u.nama_unit,
            href: `/dashboard/${u.id}/${bidang?.kode}`,
            Icon: BIDANG_MAP[bidang?.id]?.sidebarIcon,
            unitId: u.id,
          };
        });

  // ======================================================
  // [7] MENU OPERASIONAL TENANT
  // ======================================================
  user?.role === "seller" && !isAdminMode

  // ======================================================
  // [8] VISIBILITAS MENU KOPERASI — FIX FINAL
  // ======================================================
  const showAnggotaSHU =
    isAdminMode ||
    normalizedCompany?.company_type
      ?.toLowerCase()
      .includes("koperasi");

  // ===============================
  // GROUPING MENU
  // ===============================

  const dashboardMenus = menuTree.filter(
    (m) => m.label === "Dashboard"
  );

  const unitMenus = menuTree.filter(
    (m) =>
      m.module &&
      m.key !== "company-profile" &&   // 🔥 TAMBAHKAN INI
      m.key !== "anggota-shu" && 
      !["Aset & Fasilitas", "HR & Payroll", "Keuangan", "Laporan", "Dashboard", "Pengaturan"]
        .includes(m.label)
  );

  const baseMenus = menuTree.filter((m) =>
    ["Aset & Fasilitas", "HR & Payroll", "Keuangan", "Laporan"].includes(
      m.label
    )
  );

  const settingsMenus = menuTree.filter(
    (m) => m.label === "Pengaturan"
  );

  const companyProfileMenus = menuTree.filter(
    (m) => m.key === "company-profile"
  );

  const koperasiMenus = menuTree.filter(
    (m) => m.key === "anggota-shu"
  );

  // ===============================
  // [9] RENDER FUNCTION (REUSABLE)
  // ===============================

  const renderMenuButton = (menu: any) => {
    const requiresUnit = menu.route.includes(":unitId");

    // 🔥 cari unit berdasarkan module
    const unitForMenu = units.find(
      (u: any) =>
        u.bidang_usaha?.[0]?.kode?.toLowerCase() ===
        menu.module?.toLowerCase()
    );

    const unitIdForMenu = unitForMenu?.id;

    if (!isAdminMode && requiresUnit && !unitIdForMenu) return null;

    const finalRoute = requiresUnit
      ? menu.route.replace(":unitId", unitIdForMenu)
      : menu.route;

    // 🔥 ambil unit name berdasarkan module
    const unitData = units.find(
      (u: any) => u.bidang_usaha?.[0]?.kode === menu.module
    );

    const unitName = unitData?.nama_unit;

    // 🔥 icon logic
    const normalizedModule =
      menu.module?.toLowerCase().replace(/_/g, "-").trim();

    const normalizedLabel = menu.label?.trim();

    const IconComponent =
      moduleIcons[normalizedModule] ||
      baseMenuIcons[normalizedLabel] ||
      null;

    return (
      <button
        key={menu.id}
        onClick={() =>
          go(finalRoute, requiresUnit ? unitIdForMenu : undefined)
        }
        className={`flex items-start gap-3 px-3 py-2 rounded text-left ${hover}`}
      >
        {IconComponent && (
          <IconComponent size={18} className="mt-0.5 shrink-0" />
        )}

        <span>{unitName ?? menu.label}</span>
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* BACKDROP */}
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      {/* SIDEBAR */}
      <aside
        className="
          relative z-10
          h-screen w-[85vw] sm:w-80 md:w-72
          bg-white dark:bg-[#020617]
          border-r border-gray-200/60 dark:border-gray-700/50
          shadow-xl
          flex flex-col
        "
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER — SUPER PREMIUM TITAN */}
        <div className="px-4 py-3 border-b dark:border-gray-700 shrink-0">
          <div className="flex items-center gap-3">
            {/* LOGO LOCKED */}
            <div
              style={{
                width: 32,
                height: 32,
                minWidth: 32,
                minHeight: 32,
                maxWidth: 32,
                maxHeight: 32,
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <img
                src={displayLogo}
                alt="Logo"
                draggable={false}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  display: "block",
                }}
                onError={(e) => {
                  e.currentTarget.src = "/company/logo-app.png";
                }}
              />
            </div>

            {/* TITLE */}
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                {displayName}
              </div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                {isAdminMode ? "Application Admin" : "Company Dashboard"}
              </div>
            </div>

            {/* CLOSE */}
            <button
              onClick={onClose}
              className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <X size={18} />
            </button>
          </div>

          {isAdminMode && (
            <div className="mt-3 flex items-center gap-2 rounded-md border border-yellow-300/40 bg-yellow-50 text-yellow-800 px-3 py-2 text-[11px] font-semibold">
              <ShieldCheck size={14} />
              Admin Mode (Read Only)
            </div>
          )}
        </div>

        {/* SCROLL AREA */}
        <nav className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">

        {/* DASHBOARD */}
        {dashboardMenus.map(renderMenuButton)}

        {/* UNIT USAHA */}
        {unitMenus.length > 0 && (
          <div className="mt-4">
            <div className="text-xs font-semibold text-gray-400 mb-2 px-3">
              UNIT USAHA
            </div>
            {unitMenus.map(renderMenuButton)}
          </div>
        )}

          {/* RFQ & TENDER — KHUSUS SELLER & OWNER */}
          {(user?.role === "seller" || user?.role === "owner") && !isAdminMode && (
            <button
              onClick={() => go("/rfq-center")}
              className={`flex items-start gap-3 px-3 py-2 rounded text-left ${hover}`}
            >
              <FileSignature size={18} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>RFQ & Tender</span>
            </button>
          )}

          {/* BASE MENU */}
          {baseMenus.length > 0 && (
            <div className="mt-4 border-t pt-4 dark:border-gray-700">
              {baseMenus.map(renderMenuButton)}
            </div>
          )}


          {/* EVENT ORGANIZER — KHUSUS ROLE EVENT_ORGANIZER */}
          {roles.includes("event_organizer") && !isAdminMode && (
            <button
              onClick={() => go("/dashboard/organizer")}
              className={`flex items-start gap-3 px-3 py-2 rounded text-left ${hover}`}
            >
              <Rocket size={18} className="mt-0.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
              <span>Event Organizer</span>
            </button>
          )}

          {/* MENU KHUSUS EMPLOYEE */}
          {hasRole("EMPLOYEE") && !isAdminMode && (
            <div className="mt-4">
              <div className="text-xs font-semibold text-gray-400 mb-2 px-3">
                MENU KARYAWAN
              </div>

              <button
                onClick={() => go("/dashboard")}
                className={`flex items-start gap-3 px-3 py-2 rounded text-left ${hover}`}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </button>
            </div>
          )}

          {user?.role === "seller" && !isAdminMode && (
            <div className="mt-2">
              <div className="text-xs font-semibold text-gray-400 mb-2 px-3">
                OPERASIONAL TOKO
              </div>

              <button
                onClick={() => go("/dashboard/bidang-usaha/toko/products")}
                className={`flex items-start gap-3 px-3 py-2 rounded text-left ${hover}`}
              >
                <Boxes size={18} />
                <span>Products</span>
              </button>

              <button
                onClick={() => go("/dashboard/bidang-usaha/toko/inventory")}
                className={`flex items-start gap-3 px-3 py-2 rounded text-left ${hover}`}
              >
                <PackageCheck size={18} />
                <span>Inventory</span>
              </button>

              <button
                onClick={() => go("/dashboard/bidang-usaha/toko/orders")}
                className={`flex items-start gap-3 px-3 py-2 rounded text-left ${hover}`}
              >
                <ShoppingCart size={18} />
                <span>Orders</span>
              </button>

              <button
                onClick={() => go("/dashboard/bidang-usaha/toko/assembled-products")}
                className={`flex items-start gap-3 px-3 py-2 rounded text-left ${hover}`}
              >
                <Factory size={18} />
                <span>Assembled Products</span>
              </button>
            </div>
          )}

          {/* COMPANY PROFILE */}
          {companyProfileMenus.length > 0 && (
            <div className="mt-6">
              <div className="text-xs font-semibold text-gray-400 mb-2 px-3">
                COMPANY PROFILE
              </div>

              {companyProfileMenus.map((menu) => {
                const label =
                  normalizedCompany?.company_type && normalizedCompany?.company_name
                    ? `${normalizedCompany.company_type} ${normalizedCompany.company_name}`
                    : menu.label;

                return (
                  <button
                    key={menu.id}
                    onClick={() => go(menu.route)}
                    className={`flex items-start gap-3 px-3 py-2 rounded text-left ${hover}`}
                  >
                    <FileText size={18} className="mt-0.5 shrink-0" />
                    <span className="leading-snug break-words">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {/* ANGGOTA & SHU — KHUSUS KOPERASI */}
          {koperasiMenus.length > 0 && showAnggotaSHU && (
            <div className="mt-2">
              {koperasiMenus.map(renderMenuButton)}
            </div>
          )}

          {/* SETTINGS KHUSUS SELLER */}
          {isSellerOnly && (
            <button
              onClick={() => go("/dashboard/settings")}
              className={`flex items-start gap-3 px-3 py-2 rounded text-left ${hover}`}
            >
              <Settings size={18} className="mt-0.5 shrink-0" />
              <span>Settings Toko</span>
            </button>
          )}

          {isSellerOnly && (
            <button
              onClick={() => go("/tenant-terms")}
              className={`flex items-start gap-3 px-3 py-2 rounded text-left ${hover}`}
            >
              <Rocket size={18} className="mt-0.5 shrink-0" />
              <span>Upgrade System Bisnis</span>
            </button>
          )}

          {/* PENGATURAN */}
          {settingsMenus.length > 0 && (
            <div className="mt-4 border-t pt-4 dark:border-gray-700">
              {settingsMenus.map(renderMenuButton)}
            </div>
          )}

          {/* FOOTER — MINIMAL */}
          <div className="mt-10 px-4 py-3 text-center border-t dark:border-gray-700">
            <img
              src="/company/logo-app.png"
              alt="Aruna Logo"
              className="h-6 mx-auto mb-2 opacity-80"
            />
            <div className="text-xs font-medium text-gray-700 dark:text-gray-300">
              Aruna Business System
            </div>
            <div className="text-[10px] text-gray-400 mt-1">
              © 2025 Aruna
            </div>
          </div>

          <div className="h-6" />
        </nav>
      </aside>
    </div>
  );
}
