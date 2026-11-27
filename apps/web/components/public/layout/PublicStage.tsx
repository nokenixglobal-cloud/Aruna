//==================================================
// apps/web/components/public/layout/PublicStage.tsx
//==================================================

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PublicStageProps {
  children: ReactNode;
  className?: string;
  stageClassName?: string;
}

export default function PublicStage({
  children,
  className,
  stageClassName,
}: PublicStageProps) {
  return (
    <section
      className={cn(`
        relative
        w-full
        py-4
        transition-colors
        duration-300
      `, stageClassName)}
    >

      <div
        className="
          relative
          mx-auto
          w-full
          max-w-[1600px]
          px-2
          sm:px-4
          lg:px-6
        "
      >

        <div
          className={cn(
            `
              relative
              overflow-hidden
              rounded-[32px]

              border
              border-[var(--border-soft)]

              bg-[var(--surface)]

              shadow-[0_28px_80px_rgba(0,0,0,0.08)]

              transition-all
              duration-300

              dark:shadow-[0_28px_80px_rgba(0,0,0,0.35)]
            `,
            className,
          )}
        >

          {/* Theme ambient glow */}

          <div
            className="
              pointer-events-none
              absolute
              -right-32
              -top-32
              h-72
              w-72
              rounded-full
              opacity-10
              blur-3xl
            "
            style={{
              background:
                "var(--brand-primary)",
            }}
          />


          {/* Content */}

          <div
            className="
              relative
              z-10
            "
          >
            {children}
          </div>


        </div>

      </div>

    </section>
  );
}
