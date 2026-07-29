//===========================================
// D:\aruna\apps\web\app\dashboard\layout.tsx // psql -U postgres -d aruna_db //
//===========================================

"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";

// UI & Layout
import { ThemeProvider } from "../../components/ui/theme/ThemeProvider";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";

// Contexts
import { DashboardModeProvider } from "@/app/dashboard/DashboardModeContext";
import { DashboardDataProvider } from "@/app/dashboard/DashboardDataContext";
import { SystemFormatProvider } from "@/contexts/SystemFormatContext";

// Constants (dipertahankan)
import { BIDANG_USAHA_MASTER } from "@/constants/bidangUsaha";
import SubHeaderApotik from "@/components/subheader/SubHeaderApotik";
import SubHeaderFinance from "@/components/subheader/SubHeaderFinance";
import SubHeaderHospitality from "@/components/subheader/SubHeaderHospitality";
import SubHeaderKesehatan from "@/components/subheader/SubHeaderKesehatan";
import SubHeaderKonstruksi from "@/components/subheader/SubHeaderKonstruksi";
import SubHeaderMediaKreatif from "@/components/subheader/SubHeaderMediaKreatif";
import SubHeaderLogistik from "@/components/subheader/SubHeaderLogistik";
import SubHeaderOrganisasi from "@/components/subheader/SubHeaderOrganisasi";
import SubHeaderCafeResto from "@/components/subheader/SubHeaderCafeResto";
import SubHeaderJasaProduksi from "@/components/subheader/SubHeaderJasaProduksi";
import SubHeaderPerdaganganRetail from "@/components/subheader/SubHeaderPerdaganganRetail";
import SubHeaderAsetFasilitas from "@/components/subheader/SubHeaderAsetFasilitas";
import SubHeaderHRPayroll from "@/components/subheader/SubHeaderHRPayroll";
import SubHeaderKeuangan from "@/components/subheader/SubHeaderKeuangan";
import SubHeaderLaporan from "@/components/subheader/SubHeaderLaporan";
import SubHeaderCompanyProfile from "@/components/subheader/SubHeaderCompanyProfile";

import SubHeaderAnggotaSHU from "@/components/subheader/SubHeaderAnggotaSHU";
import SubHeaderPengaturan from "@/components/subheader/SubHeaderPengaturan";
import SubHeaderRentalService from "@/components/subheader/SubHeaderRentalService";


export default function DashboardLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  const pathname = usePathname();

  // =====================================================
  // SIDEBAR STATE
  // =====================================================
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setIsOpen(false);
  }, []);

  // =====================================================
  // AUTO HIDE SIDEBAR SAAT ROUTE BERUBAH
  // =====================================================
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // =====================================================
  // GLOBAL STATES
  // =====================================================
  const [user, setUser] = useState<any>(null);
  const [company, setCompany] = useState<any>(null);
  const [units, setUnits] = useState<any[]>([]);
  const [companyLogo, setCompanyLogo] = useState<any>(null);

  // =====================================================
  // HELPER: NORMALISASI KODE BIDANG USAHA
  // (DIPERTAHANKAN — JANGAN DIHAPUS)
  // =====================================================
  const resolveBidangKode = (unit: any): string | null => {
    return (
      unit?.bidang_usaha?.[0]?.kode ||
      unit?.bidang_usaha?.[0]?.slug ||
      unit?.bidang_kode ||
      unit?.kode ||
      null
    );
  };

  // =====================================================
  // FETCH USER — FINAL FIX
  // company & units ikut kembali
  // =====================================================
  async function getUserData() {
    try {
      const API =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

      const res = await fetch(`${API}/auth/user/me`, {
        cache: "no-store",
        credentials: "include",
      });

      if (!res.ok) return null;

      const json = await res.json();
      const user = json?.user ?? null;

      if (!user) return null;

      return {
        user,
        company: user.company ?? null,
        units: Array.isArray(user.units) ? user.units : [],
      };
    } catch (err) {
      console.error("Gagal fetch user:", err);
      return null;
    }
  }

  // =====================================================
  // INIT LOAD — FINAL
  // RAW company & units dari backend
  // =====================================================
  useEffect(() => {
    getUserData()
      .then((u) => {
        if (!u) return;

        setUser(u.user);
        setCompany(u.company ?? null);
        setUnits(Array.isArray(u.units) ? u.units : []);

        // company RAW (tenant-based)
        const comp = u.company ?? null;
        setCompany(comp);
        setCompanyLogo(comp?.company_logo ?? null);

        // units RAW — tidak di-remap
        const rawUnits = Array.isArray(u?.units) ? u.units : [];
        setUnits(rawUnits);
      })
      .catch(() => {
        setUser(null);
        setCompany(null);
        setUnits([]);
        setCompanyLogo(null);
      });
  }, []);

  // =====================================================
  // RENDER
  // =====================================================
  return (
    <SystemFormatProvider>
      <ThemeProvider>
        <DashboardModeProvider>
          <DashboardDataProvider
            value={{
              user,
              company,
              units,
              companyLogo,
              isLoading: false,
            }}
          >
            <div className="relative min-h-screen overflow-visible bg-transparent dark:bg-[#020617]">
              {/* OVERLAY SIDEBAR */}
              {isOpen && (
                <div
                  onClick={closeSidebar}
                  className="fixed inset-0 bg-black/40 z-40"
                />
              )}

              <Sidebar
                isOpen={isOpen}
                onClose={closeSidebar}
                user={user}
                company={company}
                units={units}
              />
              
              {/* SUB HEADER BIDANG USAHA */}
              {pathname.includes("/apotik") && <SubHeaderApotik />}
              {pathname.includes("/finance") && <SubHeaderFinance />}
              {pathname.includes("/hospitality") && <SubHeaderHospitality />}
              {pathname.includes("/kesehatan") && <SubHeaderKesehatan />}
              {pathname.includes("/konstruksi") && <SubHeaderKonstruksi />}
              {pathname.includes("/kreatif") && <SubHeaderMediaKreatif />}
              {pathname.includes("/logistik") && <SubHeaderLogistik />}
              {pathname.includes("/organisasi") && <SubHeaderOrganisasi />}
              {pathname.includes("/cafe-resto") && <SubHeaderCafeResto />}
              {pathname.includes("/jasa-produksi") && <SubHeaderJasaProduksi />}
              {pathname.includes("/perdagangan-retail") && <SubHeaderPerdaganganRetail />}
              {pathname.includes("/rental-service") && <SubHeaderRentalService />}

              {pathname.startsWith("/dashboard/assets") && <SubHeaderAsetFasilitas />}
              {pathname.startsWith("/dashboard/hr-payroll") && <SubHeaderHRPayroll />}
              {pathname.startsWith("/dashboard/keuangan") && <SubHeaderKeuangan />}
              {pathname.startsWith("/dashboard/reports") && <SubHeaderLaporan />}
              {pathname.startsWith("/dashboard/pengaturan") && <SubHeaderPengaturan />}  

              {pathname.startsWith("/dashboard/company-profile") && <SubHeaderCompanyProfile />}  
              {pathname.startsWith("/dashboard/anggota-shu") && <SubHeaderAnggotaSHU />}  

              {/* CONTENT AREA */}
              <div className="relative z-20 flex flex-col h-full w-full">
                <Header
                  onToggleSidebar={toggleSidebar}
                  user={user}
                  company={company}
                  companyLogo={companyLogo}
                  units={units}
                />

                {/* MAIN CONTENT */}
                <main className="flex-1 overflow-visible pt-[92px] px-4 lg:px-6 pb-20">
                  {children}
                </main>
              </div>
            </div>

            {/* MODAL SLOT */}
            {modal}
          </DashboardDataProvider>
        </DashboardModeProvider>
      </ThemeProvider>
    </SystemFormatProvider>
  );
}
