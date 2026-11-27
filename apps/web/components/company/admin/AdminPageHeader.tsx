//======================================================
// apps/web/components/ui/admin/AdminPageHeader.tsx
//======================================================

"use client";

import AdminStatCard from "./AdminStatCard";

import type {
  AdminPageHeaderProps,
} from "./types";

export default function AdminPageHeader({
  title,
  subtitle,
  icon: Icon,
  actions,
  stats = [],
  className = "",
}: AdminPageHeaderProps) {

  return (
    <div
      className={`
        relative
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        text-[var(--fg)]
        shadow-sm
        transition-colors
        duration-300
        ${className}
      `}
    >

      {/* =================================================
          ACCENT
      ================================================= */}

      <div
        className="
          h-1
          w-full
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              var(--primary),
              var(--accent),
              var(--secondary)
            )
          `,
        }}
      />


      {/* =================================================
          HEADER CONTENT
      ================================================= */}

      <div
        className="
          flex
          items-start
          justify-between
          gap-6
          px-5
          py-4
        "
      >

        {/* =================================================
            LEFT
        ================================================= */}

        <div
          className="
            flex
            min-w-0
            flex-1
            items-center
            gap-3
          "
        >

          {/* ICON */}

          <div
            className="
              flex
              h-11
              w-11
              shrink-0
              items-center
              justify-center
              rounded-xl
              border
              border-[var(--border-soft)]
              transition-colors
              duration-300
            "
            style={{
              background:
                "var(--brand-primary-soft)",
            }}
          >

            <Icon
              size={22}
              style={{
                color:
                  "var(--brand-primary)",
              }}
            />

          </div>


          {/* TITLE */}

          <div
            className="
              min-w-0
            "
          >

            <h1
              className="
                truncate
                text-xl
                font-bold
                tracking-tight
                text-[var(--fg)]
              "
            >
              {title}
            </h1>


            {subtitle && (

              <p
                className="
                  mt-1
                  text-sm
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                {subtitle}
              </p>

            )}

          </div>

        </div>


        {/* =================================================
            RIGHT
        ================================================= */}

        <div
          className="
            flex
            shrink-0
            flex-col
            items-end
            gap-3
          "
        >

          {/* ACTIONS */}

          {actions && (

            <div>
              {actions}
            </div>

          )}


          {/* STATS */}

          {stats.length > 0 && (

            <div
              className="
                flex
                flex-wrap
                justify-end
                gap-2
              "
            >

              {stats.map((item) => (

                <AdminStatCard
                  key={item.label}
                  {...item}
                />

              ))}

            </div>

          )}

        </div>

      </div>


      {/* =================================================
          SUBTLE THEME GLOW
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          -right-16
          -top-16
          h-32
          w-32
          rounded-full
          opacity-[0.04]
          blur-3xl
        "
        style={{
          background:
            "var(--primary)",
        }}
      />

    </div>
  );
}