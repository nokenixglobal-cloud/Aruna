//====================================================================================
// apps\web\shared\unit-features\products\ProductsMaster\components\ViewModeButton.tsx
//====================================================================================

import React from "react";

interface ViewModeButtonProps {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

export default function ViewModeButton({
  active,
  icon,
  label,
  onClick,
}: ViewModeButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className={`
        flex
        h-8
        items-center
        gap-1.5
        rounded-lg
        px-2.5
        text-[11px]
        font-medium
        transition-all
        ${
          active
            ? "bg-[var(--brand-primary)] text-white shadow-sm"
            : "text-[var(--text-soft)] hover:bg-[var(--surface)] hover:text-[var(--fg)]"
        }
      `}
    >
      {icon}

      <span className="hidden md:inline">
        {label}
      </span>
    </button>
  );
}

