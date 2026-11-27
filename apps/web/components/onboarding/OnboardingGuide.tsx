//======================================================
// apps/web/components/onboarding/OnboardingGuide.tsx
//======================================================

"use client";

import {
  ChevronRight,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

import {
  getIcon,
} from "@/constants/icons";


/* =====================================================
   TYPES
===================================================== */

interface MenuData {
  id: string;

  label: string;

  key: string;

  route?: string | null;

  icon?: string | null;

  is_active?: boolean;

  is_visible?: boolean;
}

interface OnboardingStepData {
  id: string;

  menu_id: string;

  company_type_kode?: string | null;

  bidang_usaha_id?: string | null;

  title: string;

  description?: string | null;

  order_number: number;

  is_required: boolean;

  is_active: boolean;
}

interface UserCompanyData {
  company_name?: string;

  name?: string;

  company_type?: string | null;
}

interface UserData {
  company?: UserCompanyData | null;

  company_name?: string;

  tenant_name?: string;

  company_type_kode?: string | null;

  company_type_code?: string | null;
}

interface GuideItem {
  id: string;

  title: string;

  description: string;

  href: string;

  icon: string | null | undefined;

  order_number: number;

  is_required: boolean;
}


/* =====================================================
   COMPONENT
===================================================== */

export function OnboardingGuide() {

  const [
    companyName,
    setCompanyName,
  ] = useState(
    "Perusahaan Anda",
  );

  const [
    guideItems,
    setGuideItems,
  ] = useState<GuideItem[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);


  const API_URL =
    process.env.NEXT_PUBLIC_API_URL!;


  /* =====================================================
     LOAD ONBOARDING
  ===================================================== */

  useEffect(() => {

    async function loadOnboarding() {

      try {

        setLoading(true);


        /* =================================================
           LOAD USER
        ================================================= */

        const userResponse =
          await fetch(
            `${API_URL}/auth/user/me`,
            {
              credentials:
                "include",
            },
          );

        if (
          !userResponse.ok
        ) {
          return;
        }

        const userData =
          await userResponse.json();

        const user: UserData =
          userData?.user;


        /* =================================================
           COMPANY NAME
        ================================================= */

        const name =
          user?.company?.company_name ||
          user?.company?.name ||
          user?.company_name ||
          user?.tenant_name;

        if (
          name?.trim()
        ) {

          setCompanyName(
            name.trim(),
          );

        }


        /* =================================================
           COMPANY TYPE
           
           Mendukung beberapa kemungkinan
           struktur response auth.
        ================================================= */
				const companyTypeKode =
					user?.company?.company_type;

        /*
         * Tanpa Company Type, tidak ada
         * onboarding yang dapat difilter.
         */

        if (
          !companyTypeKode
        ) {

          setGuideItems([]);

          return;

        }


        /* =================================================
           LOAD ONBOARDING CONTEXT
           
           Data berasal dari:
           core.onboarding_steps
        ================================================= */

        const onboardingResponse =
          await fetch(
            `${API_URL}/onboarding-steps/context?company_type_kode=${encodeURIComponent(
              companyTypeKode,
            )}`,
            {
              credentials:
                "include",
            },
          );

        if (
          !onboardingResponse.ok
        ) {

          setGuideItems([]);

          return;

        }

        const onboardingData =
          await onboardingResponse.json();

        const steps:
          OnboardingStepData[] =
          Array.isArray(
            onboardingData,
          )
            ? onboardingData
            : [];


        /* =================================================
           LOAD MASTER MENU
           
           Digunakan untuk mengambil:
           - route
           - icon
           - label
        ================================================= */

        const menuResponse =
          await fetch(
            `${API_URL}/menus`,
            {
              credentials:
                "include",
            },
          );

        if (
          !menuResponse.ok
        ) {

          setGuideItems([]);

          return;

        }

        const menuData =
          await menuResponse.json();

        const menus:
          MenuData[] =
          Array.isArray(
            menuData,
          )
            ? menuData
            : [];


        /* =================================================
           MAP ONBOARDING STEP -> MENU
        ================================================= */
				const items: GuideItem[] =
					steps
						.filter(
							(step) =>
								step.is_active !== false,
						)
						.reduce<GuideItem[]>(
							(
								result,
								step,
							) => {

								const menu =
									menus.find(
										(item) =>
											item.id ===
											step.menu_id,
									);

								if (
									!menu ||
									!menu.route
								) {
									return result;
								}

								result.push({

									id:
										step.id,

									title:
										step.title?.trim() ||
										menu.label,

									description:
										step.description?.trim() ||
										"",

									href:
										menu.route,

									icon:
										menu.icon,

									order_number:
										step.order_number ?? 0,

									is_required:
										step.is_required !== false,

								});

								return result;

							},
							[],
						)
						.sort(
							(a, b) =>
								a.order_number -
								b.order_number,
						);


				setGuideItems(
					items,
				);

      } catch {
        /*
         * Jika gagal mengambil data,
         * tampilkan state kosong.
         */

        setGuideItems([]);

      } finally {

        setLoading(false);

      }

    }

    void loadOnboarding();

  }, [
    API_URL,
  ]);


  /* =====================================================
     LOADING
  ===================================================== */

  if (loading) {

    return (

      <section
        className="
          flex
          w-full
          flex-col
          justify-center
        "
      >

        <div
          className="
            h-10
            w-64
            animate-pulse
            rounded-xl
            bg-[var(--surface-soft)]
          "
        />

        <div
          className="
            mt-5
            h-16
            w-full
            max-w-xl
            animate-pulse
            rounded-xl
            bg-[var(--surface-soft)]
          "
        />

        <div
          className="
            mt-8
            space-y-3
          "
        >

          <div
            className="
              h-20
              w-full
              animate-pulse
              rounded-2xl
              bg-[var(--surface-soft)]
            "
          />

          <div
            className="
              h-20
              w-full
              animate-pulse
              rounded-2xl
              bg-[var(--surface-soft)]
            "
          />

        </div>

      </section>

    );

  }


  /* =====================================================
     RENDER
  ===================================================== */

  return (

    <section
      className="
        flex
        w-full
        flex-col
        justify-center
      "
    >

      {/* =================================================
          HEADER
      ================================================= */}

      <div>

        <p
          className="
            text-sm
            font-medium
            text-[var(--text-soft)]
          "
        >
          Selamat Datang
        </p>

        <h1
          className="
            mt-1
            text-4xl
            font-bold
            leading-tight
            text-[var(--fg)]
            xl:text-5xl
          "
        >

          <span
            className="
              text-[var(--primary)]
            "
          >
            {companyName}
          </span>

        </h1>

      </div>


      {/* =================================================
          INTRO
      ================================================= */}

      <p
        className="
          mt-5
          max-w-xl
          text-lg
          leading-8
          text-[var(--text-soft)]
        "
      >
        Untuk mulai menggunakan Aruna,
        lengkapi beberapa data operasional
        berikut terlebih dahulu.
      </p>


      {/* =================================================
          GUIDE
          
          Tidak ada data onboarding hardcode.
          Semua berasal dari database.
      ================================================= */}

      {guideItems.length > 0 && (

        <div
          className="
            mt-8
            space-y-3
          "
        >

          {guideItems.map(
            (
              item,
            ) => {

              const Icon =
                item.icon
                  ? getIcon(
                      item.icon,
                    )
                  : null;

              return (

                <a
                  key={
                    item.id
                  }

                  href={
                    item.href
                  }

                  className="
                    group
                    flex
                    items-center
                    gap-4
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    p-4
                    transition-all
                    duration-200
                    hover:border-[var(--primary)]
                    hover:bg-[var(--brand-primary-soft)]
                  "
                >

                  {/* =================================================
                      ICON
                  ================================================= */}

                  <div
                    className="
                      flex
                      h-11
                      w-11
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      bg-[var(--brand-primary-soft)]
                      text-[var(--primary)]
                    "
                  >

                    {Icon ? (

                      <Icon
                        size={19}
                      />

                    ) : (

                      <ChevronRight
                        size={19}
                      />

                    )}

                  </div>


                  {/* =================================================
                      TEXT
                  ================================================= */}

                  <div
                    className="
                      min-w-0
                      flex-1
                    "
                  >

                    <h2
                      className="
                        text-sm
                        font-bold
                        text-[var(--fg)]
                      "
                    >
                      {item.title}
                    </h2>

                    {item.description && (

                      <p
                        className="
                          mt-1
                          text-xs
                          leading-5
                          text-[var(--text-soft)]
                        "
                      >
                        {
                          item.description
                        }
                      </p>

                    )}

                  </div>


                  {/* =================================================
                      REQUIRED
                  ================================================= */}

                  {item.is_required && (

                    <span
                      className="
                        shrink-0
                        rounded-full
                        bg-[var(--brand-primary-soft)]
                        px-2
                        py-1
                        text-[10px]
                        font-medium
                        text-[var(--primary)]
                      "
                    >
                      Wajib
                    </span>

                  )}


                  {/* =================================================
                      ARROW
                  ================================================= */}

                  <ChevronRight
                    size={17}
                    className="
                      shrink-0
                      text-[var(--text-soft)]
                      transition-transform
                      duration-200
                      group-hover:translate-x-1
                      group-hover:text-[var(--primary)]
                    "
                  />

                </a>

              );

            },
          )}

        </div>

      )}


      {/* =================================================
          EMPTY
          
          Tidak ada onboarding yang dikonfigurasi
          untuk Company Type user.
      ================================================= */}

      {guideItems.length === 0 && (

        <div
          className="
            mt-8
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-5
            py-6
            text-sm
            leading-6
            text-[var(--text-soft)]
          "
        >
          Belum ada onboarding yang perlu
          dilengkapi untuk perusahaan Anda.
        </div>

      )}


      {/* =================================================
          FOOTNOTE
      ================================================= */}

      {guideItems.length > 0 && (

        <div
          className="
            mt-8
            border-l-2
            border-[var(--primary)]
            pl-4
            text-sm
            leading-6
            text-[var(--text-soft)]
          "
        >
          Lengkapi data secara berurutan agar
          sistem siap mendukung operasional bisnis
          Anda.
        </div>

      )}

    </section>

  );

}