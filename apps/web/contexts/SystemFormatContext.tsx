//===================================================
// D:\aruna\apps\web\contexts\SystemFormatContext.tsx
//===================================================

"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

export type SystemFormatSettings = {
  thousand_separator: "." | "," | "space" | "none";
  decimal_separator: "." | ",";
  decimal_digits: number;

  currency_symbol: string;
  currency_position: "before" | "after";
  currency_space: boolean;

  percent_decimal: number;
};

type ContextType = {
  settings: SystemFormatSettings | null;
  loading: boolean;
  refresh: () => Promise<void>;
};

const SystemFormatContext = createContext<ContextType | null>(null);

export function SystemFormatProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, setSettings] =
    useState<SystemFormatSettings | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const res = await fetch("/api/pengaturan/system/format");
      const data = await res.json();
      setSettings(data);
    } catch (err) {
      console.error("Gagal load system format", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <SystemFormatContext.Provider
      value={{
        settings,
        loading,
        refresh: load,
      }}
    >
      {children}
    </SystemFormatContext.Provider>
  );
}

export function useSystemFormatContext() {
  const ctx = useContext(SystemFormatContext);
  if (!ctx) {
    throw new Error(
      "useSystemFormatContext harus dipakai di dalam SystemFormatProvider",
    );
  }
  return ctx;
}
