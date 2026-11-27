//============================================================
// apps\web\app\dashboard\(company)\employee\schedule\page.tsx
//============================================================

"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Sun,
  Moon,
  ChevronRight,
  Timer,
  BriefcaseBusiness,
  Sparkles,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import { useTheme } from "@/components/ui/theme/ThemeProvider";

export default function SchedulePage() {
  const router = useRouter();
  const { palette } = useTheme();

  const todayShift = "08:00 - 17:00";

  const upcoming = [
    {
      day: "Besok",
      date: "Shift berikutnya",
      time: "08:00 - 17:00",
      type: "DAY",
    },
    {
      day: "Rabu",
      date: "Shift sore",
      time: "13:00 - 21:00",
      type: "EVENING",
    },
    {
      day: "Kamis",
      date: "Shift berikutnya",
      time: "08:00 - 17:00",
      type: "DAY",
    },
  ];

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >

        {/* =====================================================
            HEADER
        ===================================================== */}

        <PageHeader
          className="mt-6"
        />

        {/* =====================================================
            PREMIUM HERO
        ===================================================== */}

        <GlassCard
          className="
            relative
            overflow-hidden
            p-0
          "
        >
          {/* Ambient glow */}

          <div
            className="
              pointer-events-none
              absolute
              -right-20
              -top-24
              h-72
              w-72
              rounded-full
              opacity-20
              blur-3xl
            "
            style={{
              background: palette.primary,
            }}
          />

          <div
            className="
              pointer-events-none
              absolute
              -bottom-24
              -left-20
              h-56
              w-56
              rounded-full
              opacity-10
              blur-3xl
            "
            style={{
              background: palette.secondary,
            }}
          />

          <div
            className="
              relative
              grid
              gap-6
              p-5
              sm:p-7
              lg:grid-cols-[1fr_auto]
              lg:items-center
            "
          >
            {/* LEFT */}

            <div>
              <div
                className="
                  mb-4
                  inline-flex
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-3
                  py-1.5
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.18em]
                  text-[var(--text-soft)]
                "
              >
                <span
                  className="
                    h-1.5
                    w-1.5
                    animate-pulse
                    rounded-full
                  "
                  style={{
                    background: palette.primary,
                  }}
                />

                Work Schedule
              </div>

              <div
                className="
                  flex
                  items-start
                  gap-4
                "
              >
                <div
                  className="
                    hidden
                    h-14
                    w-14
                    shrink-0
                    items-center
                    justify-center
                    rounded-2xl
                    text-white
                    shadow-lg
                    sm:flex
                  "
                  style={{
                    background: `linear-gradient(
                      135deg,
                      ${palette.primary},
                      ${palette.secondary}
                    )`,
                  }}
                >
                  <BriefcaseBusiness size={24} />
                </div>

                <div>
                  <p
                    className="
                      text-xs
                      font-medium
                      text-[var(--text-soft)]
                    "
                  >
                    Shift Aktif Hari Ini
                  </p>

                  <h2
                    className="
                      mt-1
                      text-3xl
                      font-bold
                      tracking-tight
                      text-[var(--fg)]
                      sm:text-4xl
                    "
                  >
                    {todayShift}
                  </h2>

                  <p
                    className="
                      mt-2
                      max-w-xl
                      text-xs
                      leading-5
                      text-[var(--text-soft)]
                      sm:text-sm
                    "
                  >
                    Jadwal kerja Anda hari ini.
                    Pastikan hadir sesuai waktu yang
                    telah ditentukan.
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT STATUS */}

            <div
              className="
                min-w-[210px]
                rounded-3xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
              "
            >
              <div
                className="
                  flex
                  items-center
                  justify-between
                "
              >
                <span
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.15em]
                    text-[var(--text-soft)]
                  "
                >
                  Status
                </span>

                <Sparkles
                  size={14}
                  style={{
                    color: palette.primary,
                  }}
                />
              </div>

              <div
                className="
                  mt-3
                  flex
                  items-center
                  gap-2
                "
              >
                <span
                  className="
                    h-2
                    w-2
                    rounded-full
                    bg-[var(--success)]
                    shadow-[0_0_10px_var(--success)]
                  "
                />

                <span
                  className="
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Shift Aktif
                </span>
              </div>

              <p
                className="
                  mt-2
                  text-[10px]
                  leading-4
                  text-[var(--text-soft)]
                "
              >
                Jadwal hari ini telah tersedia
                dan siap digunakan.
              </p>
            </div>
          </div>
        </GlassCard>

        {/* =====================================================
            SUMMARY
        ===================================================== */}

        <div
          className="
            grid
            grid-cols-1
            gap-4
            sm:grid-cols-2
            lg:grid-cols-3
          "
        >
          <StatCard
            title="Shift Hari Ini"
            value={todayShift}
            icon={Clock}
            variant="info"
          />

          <StatCard
            title="Total Shift Minggu Ini"
            value="5 Hari"
            icon={CalendarDays}
            variant="success"
          />

          <StatCard
            title="Total Jam Mingguan"
            value="40 Jam"
            icon={Timer}
            variant="neutral"
          />
        </div>

        {/* =====================================================
            TODAY DETAIL
        ===================================================== */}

        <GlassCard
          className="
            relative
            overflow-hidden
            p-5
            sm:p-6
          "
        >
          <div
            className="
              flex
              flex-col
              gap-5
              lg:flex-row
              lg:items-center
              lg:justify-between
            "
          >
            {/* TITLE */}

            <div
              className="
                flex
                items-center
                gap-3
              "
            >
              <div
                className="
                  flex
                  h-11
                  w-11
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  bg-[var(--brand-primary-soft)]
                "
                style={{
                  color: palette.primary,
                }}
              >
                <Clock size={19} />
              </div>

              <div>
                <p
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.15em]
                    text-[var(--text-soft)]
                  "
                >
                  Today&apos;s Schedule
                </p>

                <h3
                  className="
                    mt-1
                    text-base
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Shift Aktif Hari Ini
                </h3>
              </div>
            </div>

            {/* TIME */}

            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-5
                py-3
              "
            >
              <div
                className="
                  flex
                  items-center
                  gap-3
                "
              >
                <span
                  className="
                    text-2xl
                    font-bold
                    tracking-tight
                    text-[var(--fg)]
                  "
                >
                  {todayShift}
                </span>

                <span
                  className="
                    rounded-full
                    bg-[var(--success)]/10
                    px-2
                    py-1
                    text-[9px]
                    font-semibold
                    text-[var(--success)]
                  "
                >
                  Aktif
                </span>
              </div>
            </div>
          </div>

          {/* SHIFT TIMELINE */}

          <div
            className="
              mt-6
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >
            <div
              className="
                flex
                items-center
                justify-between
                text-[10px]
              "
            >
              <div>
                <p
                  className="
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Mulai
                </p>

                <p
                  className="
                    mt-0.5
                    text-[var(--text-soft)]
                  "
                >
                  08:00
                </p>
              </div>

              <div
                className="
                  flex
                  flex-1
                  items-center
                  px-4
                "
              >
                <div
                  className="
                    relative
                    h-1.5
                    w-full
                    overflow-hidden
                    rounded-full
                    bg-[var(--border-soft)]
                  "
                >
                  <div
                    className="
                      absolute
                      inset-y-0
                      left-0
                      w-1/3
                      rounded-full
                    "
                    style={{
                      background: `linear-gradient(
                        90deg,
                        ${palette.primary},
                        ${palette.secondary}
                      )`,
                    }}
                  />
                </div>
              </div>

              <div className="text-right">
                <p
                  className="
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Selesai
                </p>

                <p
                  className="
                    mt-0.5
                    text-[var(--text-soft)]
                  "
                >
                  17:00
                </p>
              </div>
            </div>
          </div>

          <p
            className="
              mt-4
              text-xs
              text-[var(--text-soft)]
            "
          >
            Pastikan hadir tepat waktu sesuai
            jadwal kerja yang telah ditentukan.
          </p>
        </GlassCard>

        {/* =====================================================
            UPCOMING HEADER
        ===================================================== */}

        <div
          className="
            flex
            items-end
            justify-between
            gap-4
          "
        >
          <div>
            <div
              className="
                flex
                items-center
                gap-2
              "
            >
              <CalendarDays
                size={17}
                style={{
                  color: palette.primary,
                }}
              />

              <h3
                className="
                  text-base
                  font-bold
                  text-[var(--fg)]
                "
              >
                Shift Mendatang
              </h3>
            </div>

            <p
              className="
                mt-1
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Jadwal kerja beberapa hari ke depan.
            </p>
          </div>

          <span
            className="
              hidden
              rounded-full
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-3
              py-1.5
              text-[9px]
              font-semibold
              text-[var(--text-soft)]
              sm:inline-flex
            "
          >
            3 Jadwal
          </span>
        </div>

        {/* =====================================================
            UPCOMING LIST
        ===================================================== */}

        <div
          className="
            grid
            gap-3
            lg:grid-cols-3
          "
        >
          {upcoming.map((item, index) => {
            const isDay =
              item.type === "DAY";

            return (
              <GlassCard
                key={index}
                className="
                  group
                  relative
                  overflow-hidden
                  p-0
                  transition-all
                  duration-300
                  hover:-translate-y-1
                "
              >
                {/* Accent line */}

                <div
                  className="
                    absolute
                    inset-x-0
                    top-0
                    h-1
                  "
                  style={{
                    background: isDay
                      ? "var(--warning)"
                      : palette.primary,
                  }}
                />

                <div className="p-5">
                  {/* TOP */}

                  <div
                    className="
                      flex
                      items-start
                      justify-between
                      gap-3
                    "
                  >
                    <div
                      className="
                        flex
                        items-center
                        gap-3
                      "
                    >
                      <div
                        className="
                          flex
                          h-11
                          w-11
                          shrink-0
                          items-center
                          justify-center
                          rounded-2xl
                        "
                        style={{
                          background: isDay
                            ? "color-mix(in srgb, var(--warning) 12%, transparent)"
                            : "color-mix(in srgb, var(--primary) 12%, transparent)",
                          color: isDay
                            ? "var(--warning)"
                            : "var(--primary)",
                        }}
                      >
                        {isDay ? (
                          <Sun size={20} />
                        ) : (
                          <Moon size={20} />
                        )}
                      </div>

                      <div>
                        <p
                          className="
                            text-base
                            font-bold
                            text-[var(--fg)]
                          "
                        >
                          {item.day}
                        </p>

                        <p
                          className="
                            mt-0.5
                            text-[9px]
                            text-[var(--text-soft)]
                          "
                        >
                          {item.date}
                        </p>
                      </div>
                    </div>

                    <span
                      className="
                        rounded-full
                        border
                        px-2.5
                        py-1
                        text-[9px]
                        font-bold
                      "
                      style={{
                        background: isDay
                          ? "color-mix(in srgb, var(--warning) 10%, transparent)"
                          : "color-mix(in srgb, var(--primary) 10%, transparent)",
                        color: isDay
                          ? "var(--warning)"
                          : "var(--primary)",
                        borderColor: isDay
                          ? "color-mix(in srgb, var(--warning) 25%, transparent)"
                          : "color-mix(in srgb, var(--primary) 25%, transparent)",
                      }}
                    >
                      {isDay
                        ? "SIANG"
                        : "SORE"}
                    </span>
                  </div>

                  {/* TIME */}

                  <div
                    className="
                      mt-6
                      rounded-2xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                      p-4
                    "
                  >
                    <p
                      className="
                        text-[9px]
                        font-bold
                        uppercase
                        tracking-[0.15em]
                        text-[var(--text-soft)]
                      "
                    >
                      Jam Kerja
                    </p>

                    <div
                      className="
                        mt-1
                        flex
                        items-center
                        justify-between
                        gap-3
                      "
                    >
                      <span
                        className="
                          text-xl
                          font-bold
                          tracking-tight
                          text-[var(--fg)]
                        "
                      >
                        {item.time}
                      </span>

                      <Clock
                        size={17}
                        className="
                          text-[var(--text-soft)]
                        "
                      />
                    </div>
                  </div>

                  {/* FOOTER */}

                  <div
                    className="
                      mt-4
                      flex
                      items-center
                      justify-between
                    "
                  >
                    <span
                      className="
                        text-[9px]
                        font-medium
                        text-[var(--text-soft)]
                      "
                    >
                      Jadwal terkonfirmasi
                    </span>

                    <ChevronRight
                      size={15}
                      className="
                        text-[var(--text-soft)]
                        transition-transform
                        duration-300
                        group-hover:translate-x-1
                      "
                    />
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>

        {/* =====================================================
            WEEKLY INSIGHT
        ===================================================== */}

        <GlassCard
          className="
            relative
            overflow-hidden
            p-5
            sm:p-6
          "
        >
          <div
            className="
              flex
              flex-col
              gap-5
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div
              className="
                flex
                items-center
                gap-3
              "
            >
              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--brand-primary-soft)]
                "
                style={{
                  color: palette.primary,
                }}
              >
                <Timer size={18} />
              </div>

              <div>
                <h3
                  className="
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Ringkasan Minggu Ini
                </h3>

                <p
                  className="
                    mt-0.5
                    text-[10px]
                    text-[var(--text-soft)]
                  "
                >
                  Total beban jadwal kerja Anda.
                </p>
              </div>
            </div>

            <div
              className="
                flex
                items-center
                gap-6
              "
            >
              <div>
                <p
                  className="
                    text-[9px]
                    uppercase
                    tracking-wider
                    text-[var(--text-soft)]
                  "
                >
                  Shift
                </p>

                <p
                  className="
                    mt-1
                    text-xl
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  5
                </p>
              </div>

              <div
                className="
                  h-8
                  w-px
                  bg-[var(--border-soft)]
                "
              />

              <div>
                <p
                  className="
                    text-[9px]
                    uppercase
                    tracking-wider
                    text-[var(--text-soft)]
                  "
                >
                  Jam Kerja
                </p>

                <p
                  className="
                    mt-1
                    text-xl
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  40
                  <span
                    className="
                      ml-1
                      text-xs
                      font-medium
                      text-[var(--text-soft)]
                    "
                  >
                    jam
                  </span>
                </p>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

  );
}