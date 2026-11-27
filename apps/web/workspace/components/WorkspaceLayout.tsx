//==================================================
// apps\web\workspace\components\WorkspaceLayout.tsx
//==================================================

"use client";

import ModuleFavorite from "./ModuleFavorite";
import ModuleHero from "./ModuleHero";
import ModuleQuickMenu from "./ModuleQuickMenu";
import ModuleRecentActivity from "./ModuleRecentActivity";
import ModuleStats from "./ModuleStats";

export default function WorkspaceLayout({
  children,
}: {
  children?: React.ReactNode;
}) {
  return (
    <div
      className="
        relative
        min-h-screen
        w-full
        overflow-hidden
      "
    >
      {/* =================================================
          AMBIENT BACKGROUND
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          overflow-hidden
        "
      >
        <div
          className="
            absolute
            -left-32
            -top-32
            h-[420px]
            w-[420px]
            rounded-full
            bg-[color-mix(in_srgb,var(--primary)_6%,transparent)]
            blur-3xl
          "
        />

        <div
          className="
            absolute
            -right-32
            top-[28%]
            h-[360px]
            w-[360px]
            rounded-full
            bg-[color-mix(in_srgb,var(--accent)_5%,transparent)]
            blur-3xl
          "
        />
      </div>

      {/* =================================================
          MAIN
      ================================================= */}

      <div
        className="
          relative
          z-10
          space-y-8
        "
      >
        {/* HERO */}

        <ModuleHero />

        {/* BUSINESS OVERVIEW */}

        <ModuleStats />

        {/* =================================================
            MODULE AREA
        ================================================= */}

        <div
          className="
            grid
            grid-cols-1
            gap-6
            xl:grid-cols-12
          "
        >
          {/* MAIN MODULE */}

          <div
            className="
              space-y-6
              xl:col-span-8
            "
          >
            <ModuleQuickMenu />

            {children}
          </div>

          {/* FAVORITES */}

          <aside
            className="
              xl:col-span-4
            "
          >
            <ModuleFavorite />
          </aside>
        </div>

        {/* =================================================
            ACTIVITY
        ================================================= */}

        <section
          className="
            relative
            overflow-hidden
            rounded-[30px]
          "
        >
          <ModuleRecentActivity />
        </section>
      </div>
    </div>
  );
}