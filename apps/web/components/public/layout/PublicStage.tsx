//===========================================================
// D:\aruna\apps\web\components\public\layout\PublicStage.tsx
//===========================================================

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PublicStageProps {
  children: ReactNode;
  className?: string;
}

export default function PublicStage({
  children,
  className,
}: PublicStageProps) {
  return (
    <section className="relative w-full py-4">
      <div className="relative max-w-[1440px] mx-auto px-6">
        <div
          className={cn(
            "relative overflow-hidden rounded-[32px] shadow-[0_28px_80px_rgba(0,0,0,0.14)]",
            className
          )}
        >
          {children}
        </div>
      </div>
    </section>
  );
}
