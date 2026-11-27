//======================================================
// apps/web/components/subheader/SubHeader.tsx
//======================================================

"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePathname } from "next/navigation";

import { useDashboard } from "@/app/dashboard/_core";
import SubheaderContainer from "./SubheaderContainer";

interface SubHeaderProps {
  sidebarWidth?: string;
}

export default function SubHeader({
  sidebarWidth = "64px",
}: SubHeaderProps) {
  const pathname = usePathname();

  const {
    company,
    activeUnit,
    sidebarMenus,
    activeMenus,
    isAdminMode,
  } = useDashboard();

  /*
   * =====================================================
   * COMPANY
   * =====================================================
   */

  const API_BASE =
    process.env.NEXT_PUBLIC_API_URL?.replace(
      "/api",
      "",
    ) ?? "http://localhost:4000";

  const companyLogo =
    company?.company_logo
      ? company.company_logo.startsWith("http")
        ? company.company_logo
        : `${API_BASE}/uploads/company-logo/${company.company_logo}`
      : "/company/logo-app.png";

  const companyName =
    company?.company_name ?? "Company";

  /*
   * =====================================================
   * UNIT
   * =====================================================
   */

  const unitLogo =
    activeUnit?.logo_unit ??
    "/unit-usaha/logo-app.png";

  const unitName =
    activeUnit?.nama_unit ??
    "Unit Usaha";

  const masterKode =
    pathname.match(
      /^\/dashboard\/master\/([^/]+)/,
    )?.[1];

  /*
   * =====================================================
   * ROOT MENU
   * =====================================================
   */

  const rootMenu = useMemo(() => {
    /*
     * ===================================================
     * ADMIN MODE
     * ===================================================
     */

    if (isAdminMode) {
      /*
       * MASTER
       */

      if (
        pathname.startsWith(
          "/dashboard/master/",
        )
      ) {
        return (
          activeMenus.find(
            (menu) =>
              menu.key === masterKode ||
              menu.module === masterKode,
          ) ?? null
        );
      }

      /*
       * ROOT ADMIN MENU
       */

      return (
        sidebarMenus
          .filter((menu) => {
            if (!menu.route) {
              return false;
            }

            return (
              pathname === menu.route ||
              pathname.startsWith(
                menu.route + "/",
              )
            );
          })
          .sort(
            (a, b) =>
              (b.route?.length ?? 0) -
              (a.route?.length ?? 0),
          )[0] ?? null
      );
    }

    /*
     * ===================================================
     * COMPANY / UNIT
     * ===================================================
     */

    const segments = pathname
      .split("/")
      .filter(Boolean);

    const isUnitRoute =
      segments.length >= 2 &&
      activeUnit &&
      segments[1] === activeUnit.id;

    /*
     * ===================================================
     * UNIT ROOT
     * ===================================================
     */

    if (isUnitRoute) {
      const unitSubMenus =
        activeMenus.filter(
          (menu) =>
            menu.menu_scope === "unit" &&
            menu.level === 2 &&
            !menu.parent_id,
        );

      return {
        id:
          `unit-root-${activeUnit.id}`,

        parent_id:
          null,

        label:
          activeUnit.nama_unit ??
          "Unit Usaha",

        key:
          `unit-root-${activeUnit.id}`,

        route:
          `/dashboard/${activeUnit.id}`,

        icon:
          null,

        module:
          null,

        level:
          1,

        permission_key:
          null,

        company_type_kode:
          null,

        order_number:
          0,

        is_base_menu:
          false,

        is_visible:
          true,

        menu_scope:
          "unit",

        children:
          unitSubMenus,
      };
    }

    /*
     * ===================================================
     * COMPANY ROOT
     * ===================================================
     */

    return (
      sidebarMenus
        .filter((menu) => {
          const href = menu.route
            ?.replace(
              ":contextUuid",
              activeUnit?.id ?? "",
            )
            .replace(
              ":unitUuid",
              activeUnit?.id ?? "",
            )
            .replace(
              ":unitId",
              activeUnit?.id ?? "",
            );

          return (
            href &&
            (
              pathname === href ||
              pathname.startsWith(
                href + "/",
              )
            )
          );
        })
        .sort(
          (a, b) =>
            (b.route?.length ?? 0) -
            (a.route?.length ?? 0),
        )[0] ?? null
    );
  }, [
    pathname,
    activeUnit,
    activeMenus,
    sidebarMenus,
    isAdminMode,
    masterKode,
  ]);

  /*
   * =====================================================
   * SUB MENU
   * =====================================================
   */

  const subMenus =
    rootMenu?.children ?? [];

  /*
   * =====================================================
   * BRAND
   * =====================================================
   */

  const isBaseMenu =
    rootMenu?.is_base_menu === true;

  const isCompanyMenu =
    rootMenu?.menu_scope === "company";

  const brandLogo =
    isAdminMode
      ? companyLogo
      : isBaseMenu || isCompanyMenu
        ? companyLogo
        : unitLogo;

  const brandName =
    isAdminMode
      ? rootMenu?.label ?? "Master"
      : isBaseMenu || isCompanyMenu
        ? rootMenu?.label ?? companyName
        : unitName;

  /*
   * =====================================================
   * ROOT HREF
   * =====================================================
   */

  const rootHref = useMemo(() => {
    if (!rootMenu?.route) {
      return "/dashboard";
    }

      return rootMenu.route
        .replace(
          ":contextUuid",
          activeUnit?.id ?? "",
        )
        .replace(
          ":unitId",
          activeUnit?.id ?? "",
        )
        .replace(
          ":unitUuid",
          activeUnit?.id ?? "",
        );
  }, [
    rootMenu,
    activeUnit,
  ]);

  /*
   * =====================================================
   * BUILD ROUTE
   * =====================================================
   */

  const buildHref = (
    route: string,
  ) => {
    if (isAdminMode) {
      return route
        .replace(
          "/:unitUuid",
          `/master/${masterKode}`,
        )
        .replace(
          "/:unitId",
          `/master/${masterKode}`,
        );
    }

    return route
      .replace(
        ":contextUuid",
        activeUnit?.id ?? "",
      )
      .replace(
        ":unitId",
        activeUnit?.id ?? "",
      )
      .replace(
        ":unitUuid",
        activeUnit?.id ?? "",
      );
  };

  /*
   * =====================================================
   * ROOT ACTIVE
   * =====================================================
   */

  const isRootActive =
    pathname === rootHref ||
    pathname.startsWith(
      rootHref + "/",
    );

  /*
   * =====================================================
   * SORT MENU
   * =====================================================
   */

  const sortedMenus =
    [...subMenus].sort(
      (a, b) =>
        (a.order_number ?? 0) -
        (b.order_number ?? 0),
    );

  /*
   * =====================================================
   * EMPTY
   * =====================================================
   */

  if (!rootMenu) {
    return null;
  }

  /*
   * =====================================================
   * RENDER
   * =====================================================
   */

  return (
    <SubheaderContainer
      sidebarWidth={sidebarWidth}
    >
      {/* =================================================
          BRAND
      ================================================= */}

      <Link
        href={rootHref}
        className={`
          group
          relative
          flex
          shrink-0
          items-center
          gap-3
          pr-5
          border-r
          border-[var(--border-soft)]
          transition-colors
          duration-200
          focus:outline-none
          focus-visible:ring-2
          focus-visible:ring-[var(--primary)]
          focus-visible:ring-offset-2
          focus-visible:ring-offset-[var(--card)]

          ${
            isRootActive
              ? "text-[var(--primary)]"
              : "text-[var(--fg)] hover:text-[var(--primary)]"
          }
        `}
      >
        {/* =================================================
            LOGO
        ================================================= */}

        <div
          className="
            relative
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            overflow-hidden
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            shadow-sm
            transition-all
            duration-200
            group-hover:border-[var(--primary)]/40
            group-hover:shadow-md
          "
        >
          <img
            src={brandLogo}
            alt={brandName}
            draggable={false}
            className="
              h-full
              w-full
              object-contain
              p-1
            "
            onError={(event) => {
              event.currentTarget.src =
                "/company/logo-app.png";
            }}
          />

          {/* ACTIVE INDICATOR */}

          {isRootActive && (
            <span
              className="
                absolute
                inset-x-1
                bottom-0
                h-0.5
                rounded-full
                bg-[var(--primary)]
              "
            />
          )}
        </div>

        {/* =================================================
            BRAND TEXT
        ================================================= */}

        <div className="min-w-0">
          <span
            className="
              block
              max-w-[220px]
              truncate
              whitespace-nowrap
              text-sm
              font-semibold
            "
          >
            {brandName}
          </span>

          {isAdminMode && (
            <span
              className="
                mt-0.5
                block
                text-[9px]
                font-medium
                uppercase
                tracking-[0.12em]
                text-[var(--text-soft)]
              "
            >
              Admin
            </span>
          )}
        </div>
      </Link>

      {/* =================================================
          MENU SCROLL AREA
      ================================================= */}

      <div
        className="
          min-w-0
          flex-1
          overflow-x-auto
          overflow-y-hidden
          overscroll-x-contain
          py-1
          pr-2

          [scrollbar-width:thin]
          [scrollbar-color:var(--border-soft)_transparent]

          [&::-webkit-scrollbar]:h-1.5
          [&::-webkit-scrollbar-track]:rounded-full
          [&::-webkit-scrollbar-track]:bg-transparent
          [&::-webkit-scrollbar-thumb]:rounded-full
          [&::-webkit-scrollbar-thumb]:bg-[var(--border-soft)]
          [&::-webkit-scrollbar-thumb:hover]:bg-[var(--primary)]
        "
      >
        {/* =================================================
            IMPORTANT:
            w-max membuat isi menu mengikuti
            total lebar semua item sehingga
            horizontal overflow benar-benar terjadi.
        ================================================= */}

        <div
          className="
            flex
            w-max
            min-w-full
            items-center
            gap-1
          "
        >
          {sortedMenus.map((menu) => {
            const href =
              buildHref(
                menu.route,
              );

            const active =
              isAdminMode
                ? (
                    pathname === href ||
                    pathname.startsWith(
                      href + "/",
                    )
                  )
                : menu.menu_scope ===
                    "unit"
                  ? pathname ===
                      href &&
                    pathname !==
                      `/dashboard/${
                        activeUnit?.id ??
                        ""
                      }`
                  : (
                      pathname === href ||
                      pathname.startsWith(
                        href + "/",
                      )
                    );

            return (
              <Link
                key={menu.id}
                href={href}
                className={`
                  group
                  relative
                  flex
                  min-h-9
                  shrink-0
                  items-center
                  whitespace-nowrap
                  rounded-xl
                  px-3
                  text-xs
                  font-medium
                  transition-all
                  duration-200
                  focus:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[var(--primary)]

                  ${
                    active
                      ? `
                        bg-[var(--brand-primary-soft)]
                        font-semibold
                        text-[var(--primary)]
                      `
                      : `
                        text-[var(--text-soft)]
                        hover:bg-[var(--surface-soft)]
                        hover:text-[var(--fg)]
                      `
                  }
                `}
              >
                {menu.label}

                {/* =================================================
                    ACTIVE INDICATOR
                ================================================= */}

                <span
                  className={`
                    pointer-events-none
                    absolute
                    bottom-0.5
                    left-1/2
                    h-0.5
                    -translate-x-1/2
                    rounded-full
                    transition-all
                    duration-200

                    ${
                      active
                        ? "w-5 opacity-100"
                        : "w-0 opacity-0"
                    }
                  `}
                  style={{
                    background:
                      "var(--primary)",
                  }}
                />
              </Link>
            );
          })}
        </div>
      </div>
    </SubheaderContainer>
  );
}

