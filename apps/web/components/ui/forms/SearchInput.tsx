//======================================================
// D:\aruna\apps\web\components\ui\forms\SearchInput.tsx
//======================================================

"use client";

import { Search } from "lucide-react";
import clsx from "clsx";

type Props = {
  placeholder?: string;
  value?: string;
  onChange?: (v: string) => void;

  className?: string;
};

export default function SearchInput({
  placeholder,
  value,
  onChange,
  className,
}: Props) {

  return (
    <div className={clsx("relative", className)}>
      <Search className="absolute left-3 top-3 text-slate-400" size={18} />
      <input
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className="
          w-full pl-10 py-2 rounded-xl
          bg-white/70 dark:bg-white/5
          border border-slate-300/40 dark:border-white/10
          focus:outline-none text-sm
        "
      />
    </div>
  );
}
