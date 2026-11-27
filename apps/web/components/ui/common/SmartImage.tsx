//=============================================
// apps\web\components\ui\common\SmartImage.tsx
//=============================================

"use client";

import Image from "next/image";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type Props = {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  fallback?: React.ReactNode;
};

type ImageState =
  | "loading"
  | "loaded"
  | "error";

function normalizeSrc(
  src?: string | null
): string | null {
  if (!src) {
    return null;
  }

  const value = src.trim();

  if (!value) {
    return null;
  }

  return value;
}

export default function SmartImage({
  src,
  alt,
  className = "h-full w-full object-cover",
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  fallback,
}: Props) {
  const imageSrc = useMemo(
    () => normalizeSrc(src),
    [src]
  );

  const [fit, setFit] = useState<
    "cover" | "contain"
  >("cover");

  const imageRef = useRef<HTMLImageElement>(null);

  const [state, setState] =
    useState<ImageState>(
      imageSrc ? "loading" : "error"
    );

  useEffect(() => {
    setFit("cover");
    if (!imageSrc) {
      setState("error");
      return;
    }

    // Cached images can finish before this effect runs after route restoration.
    const image = imageRef.current;
    if (image?.complete) {
      if (image.naturalWidth > 0 && image.naturalHeight > 0) {
        const ratio = image.naturalWidth / image.naturalHeight;
        setFit(ratio < 1.3 ? "contain" : "cover");
        setState("loaded");
      } else {
        setState("error");
      }
      return;
    }

    setState("loading");
  }, [imageSrc]);
  const defaultFallback = (
    <div
      className="
        flex
        h-full
        w-full
        items-center
        justify-center
        bg-[var(--surface-soft)]
        text-[var(--text-soft)]
      "
    >
      <div
        className="
          flex
          h-12
          w-12
          items-center
          justify-center
          rounded-2xl
          border
          border-[var(--border)]
          bg-[var(--surface)]
        "
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="2"
          />
          <circle
            cx="8.5"
            cy="8.5"
            r="1.5"
          />
          <path d="m21 15-5-5L5 21" />
        </svg>
      </div>
    </div>
  );

  if (!imageSrc || state === "error") {
    return (
      <div
        className="
          relative
          h-full
          w-full
          overflow-hidden
          bg-[var(--surface-soft)]
        "
      >
        {fallback ?? defaultFallback}
      </div>
    );
  }

  return (
    <div
      className="
        relative
        h-full
        w-full
        overflow-hidden
        bg-[var(--surface-soft)]
      "
    >
      {state === "loading" && (
        <div
          className="
            absolute
            inset-0
            z-10
            animate-pulse
            bg-[var(--surface-soft)]
          "
        />
      )}

      <Image
        key={imageSrc}
        ref={imageRef}
        src={imageSrc}
        alt={alt || "Product image"}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized
        className={`
          ${className}
          transition-all
          duration-500
          ease-out
          ${
            state === "loaded"
              ? "scale-100 opacity-100"
              : "scale-[1.02] opacity-0"
          }
        `}
        style={{
          objectFit: fit,
        }}
        onLoad={(event) => {
          const img =
            event.currentTarget;

          const width =
            img.naturalWidth;

          const height =
            img.naturalHeight;

          if (
            width > 0 &&
            height > 0
          ) {
            const ratio =
              width / height;

            /*
             * Portrait:
             * gunakan contain agar produk
             * tidak terpotong.
             *
             * Landscape:
             * gunakan cover agar card
             * tetap penuh.
             */
            setFit(
              ratio < 1.3
                ? "contain"
                : "cover"
            );
          }

          setState("loaded");
        }}
        onError={() => {
          setState("error");
        }}
      />
    </div>
  );
}

