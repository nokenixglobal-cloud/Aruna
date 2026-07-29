//======================================================
// D:\aruna\apps\web\components\ui\theme\ThemeToggle.tsx
//======================================================

"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="
        p-2 rounded-xl transition-all
        bg-slate-200 hover:bg-slate-300
        dark:bg-[#202528] dark:hover:bg-[#2A3035]
      "
    >
      {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
    </button>
  );
}
