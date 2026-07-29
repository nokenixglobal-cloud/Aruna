//==============================================================
// D:\aruna\apps\web\components\subheader\SubHeaderOrganizer.tsx
//==============================================================

"use client";

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";

const ROOT = "/dashboard/organizer";

export default function SubHeaderOrganizer() {
  const pathname = usePathname();
  const params = useParams<{ eventId?: string }>();

  const eventId = params?.eventId;

  const menu = [
    { label: "Events", href: `${ROOT}/events` },
    { label: "Participants", href: `${ROOT}/participants` },
    { label: "Reports", href: `${ROOT}/reports` },
  ];

  const eventMenu = eventId
    ? [
        { label: "Tickets", href: `${ROOT}/events/${eventId}/tickets` },
        { label: "Vouchers", href: `${ROOT}/events/${eventId}/vouchers` },
      ]
    : [];

  const isRootActive = pathname === ROOT;

  return (
    <div
      className="
        fixed left-0 right-0
        top-[48px]
        z-30
        bg-white dark:bg-[#020617]
        border-b border-gray-200/60 dark:border-gray-700/60
        flex items-center
        py-2
        pointer-events-auto
      "
    >
      <div
        className="
          flex items-center gap-6
          px-8
          -mt-[2px]
          overflow-x-auto scrollbar-hide
          w-full min-w-max
        "
      >
        {/* LOGO + TITLE */}
        <div className="flex items-center gap-3 pr-6 border-r border-gray-200/60 dark:border-gray-700/60 flex-shrink-0">
          <img
            src="/unit-usaha/logo-app.png"
            alt="Logo System"
            draggable={false}
            style={{ width: 32, height: 32, objectFit: "contain" }}
          />

          <Link
            href={ROOT}
            className={`
              text-base font-semibold whitespace-nowrap transition-colors
              ${
                isRootActive
                  ? "text-turquoise font-semibold"
                  : "text-gray-700 dark:text-gray-300 hover:text-turquoise"
              }
            `}
          >
            Event Organizer
          </Link>
        </div>

        {/* MAIN MENU */}
        <div className="flex items-center gap-4 min-w-max">
          {menu.map((m) => {
            const active =
              pathname === m.href || pathname.startsWith(`${m.href}/`);

            return (
              <Link
                key={m.href}
                href={m.href}
                className={`
                  text-sm whitespace-nowrap pb-2 transition-colors
                  ${
                    active
                      ? "text-turquoise font-semibold"
                      : "text-gray-700 dark:text-gray-300 hover:text-turquoise"
                  }
                `}
              >
                {m.label}
              </Link>
            );
          })}

          {/* EVENT LEVEL MENU (only inside event) */}
          {eventMenu.length > 0 && (
            <>
              <div className="w-px h-5 bg-gray-300 dark:bg-gray-600 mx-2" />
              {eventMenu.map((m) => {
                const active =
                  pathname === m.href || pathname.startsWith(`${m.href}/`);

                return (
                  <Link
                    key={m.href}
                    href={m.href}
                    className={`
                      text-sm whitespace-nowrap pb-2 transition-colors
                      ${
                        active
                          ? "text-turquoise font-semibold"
                          : "text-gray-700 dark:text-gray-300 hover:text-turquoise"
                      }
                    `}
                  >
                    {m.label}
                  </Link>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
