//======================================================
// D:\aruna\apps\web\components\ui\common\SmartImage.tsx
//======================================================

"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  src: string;
  alt: string;
  className?: string;
};

export default function SmartImage({ src, alt, className }: Props) {
  const [fit, setFit] = useState<"cover" | "contain">("cover");

  return (
    <div className="relative w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="100vw"
        className={className}
        style={{ objectFit: fit }}
        onLoadingComplete={(img) => {
          const ratio = img.naturalWidth / img.naturalHeight;

          // Kalau gambar terlalu tinggi / aneh rasionya → jangan crop
          if (ratio < 1.3) setFit("contain");
          else setFit("cover");
        }}
        priority
        unoptimized
      />
    </div>
  );
}
