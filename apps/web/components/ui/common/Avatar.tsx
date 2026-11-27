//=========================================
// apps/web/components/ui/common/Avatar.tsx
//=========================================

"use client";

import clsx from "clsx";

interface AvatarProps {
  src?: string | null;
  alt?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function Avatar({
  src,
  alt = "User Avatar",
  size = "md",
  className,
}: AvatarProps) {

  // =====================================================
  // DEFAULT AVATAR
  // =====================================================

  const image =
    src && src.trim() !== ""
      ? src
      : "/uploads/users/default-user.png";

  // =====================================================
  // SIZE
  // =====================================================

  const sizeClass = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-12 w-12",
  }[size];

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      className={clsx(
        "relative shrink-0 overflow-hidden rounded-full",
        "border border-[var(--border-soft)]",
        "bg-[var(--surface-soft)]",
        "transition-colors duration-200",
        sizeClass,
        className,
      )}
    >
      <img
        src={image}
        alt={alt}
        className="
          h-full
          w-full
          object-cover
          transition-transform
          duration-300
        "
      />
    </div>
  );
}