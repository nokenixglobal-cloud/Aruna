//======================================================
// apps/web/components/subheader/SubheaderContainer.tsx
//======================================================

"use client";

interface SubheaderContainerProps {
  children: React.ReactNode;
  sidebarWidth?: string;
}

export default function SubheaderContainer({
  children,
  sidebarWidth = "64px",
}: SubheaderContainerProps) {
  return (
    <div
      className="
        fixed
        right-0
        top-12
        z-[30]
        h-12
        min-w-0
        overflow-hidden
        border-b
        border-[var(--border-soft)]
        bg-[var(--card)]/80
        text-[var(--fg)]
        shadow-sm
        backdrop-blur-2xl
        transition-[left]
        duration-300
        ease-in-out
      "
      style={{
        left: sidebarWidth,
      }}
    >
      {/* =================================================
          THEME ACCENT
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          bottom-0
          left-0
          right-0
          z-20
          h-px
          opacity-60
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent 0%,
              var(--primary) 35%,
              var(--accent) 65%,
              transparent 100%
            )
          `,
        }}
      />

      {/* =================================================
          SUBTLE THEME GLOW
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          -left-20
          -top-16
          z-0
          h-28
          w-40
          rounded-full
          blur-3xl
          opacity-[0.06]
        "
        style={{
          background: "var(--primary)",
        }}
      />

      {/* =================================================
          HORIZONTAL SCROLL AREA
          
          PENTING:
          Container ini yang dibatasi oleh viewport.
          Kalau isi menu lebih panjang dari area ini,
          scrollbar horizontal akan muncul.
      ================================================= */}

      <div
        className="
          relative
          z-10
          h-full
          w-full
          min-w-0
          overflow-x-auto
          overflow-y-hidden
          overscroll-x-contain

          [scrollbar-width:auto]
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
            CONTENT

            Jangan gunakan min-w-max di wrapper ini.
            Width mengikuti viewport, sedangkan isi
            SubHeader boleh membuat overflow.
        ================================================= */}

        <div
          className="
            flex
            h-full
            min-w-max
            items-center
            gap-5
            px-4
            sm:px-6
            lg:px-8
          "
        >
          {children}
        </div>
      </div>
    </div>
  );
}

