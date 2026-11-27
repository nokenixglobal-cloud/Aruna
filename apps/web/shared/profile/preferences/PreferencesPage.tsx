//=============================================================
// apps\web\shared\profile\preferences\PreferencesPage.tsx
//=============================================================

"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, Palette, Save } from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import { useTheme } from "@/components/ui/theme/ThemeProvider";
import type { CustomThemePalette, ThemeColor, ThemeMode } from "@/components/ui/theme/theme-types";
import { THEMES } from "@/components/ui/theme/themes";
import { getUserPreferences, updateThemePreferences } from "@/lib/api/user-preferences";

import AppearanceSection from "./components/AppearanceSection";
import PreferencesSectionHeader from "./components/PreferencesSectionHeader";

type UserPreferencesResponse = {
  theme_mode?: ThemeMode;
  theme_color?: ThemeColor;
  custom_theme?: CustomThemePalette | null;
};

export interface PreferencesPageProps {
  /** Halaman tujuan untuk aksi Batal. */
  backPath?: string;
  /** Render inside the profile preference tabs without navigating away. */
  embedded?: boolean;
}

type PreferencesSnapshot = {
  mode: ThemeMode;
  color: ThemeColor;
  customTheme: CustomThemePalette | null;
};

const THEME_COLORS = Object.keys(THEMES) as ThemeColor[];

export default function PreferencesPage({ backPath = "/profile", embedded = false }: PreferencesPageProps) {
  const router = useRouter();
  const {
    mode,
    color,
    customPalette,
    setMode,
    setColor,
    setCustomPalette,
    resetCustomPalette,
  } = useTheme();

  const initialTheme = useRef({ mode, color, customPalette });
  const savedPreferences = useRef<PreferencesSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveStatus, setSaveStatus] = useState<"success" | "error" | null>(null);

  useEffect(() => {
    let mounted = true;

    const loadPreferences = async () => {
      const fallback: PreferencesSnapshot = {
        mode: initialTheme.current.mode,
        color: initialTheme.current.color,
        customTheme: initialTheme.current.customPalette,
      };

      try {
        const data = (await getUserPreferences()) as UserPreferencesResponse;
        if (!mounted) return;

        const nextMode = data.theme_mode === "light" || data.theme_mode === "dark"
          ? data.theme_mode
          : fallback.mode;
        const nextColor = data.theme_color && THEME_COLORS.includes(data.theme_color)
          ? data.theme_color
          : fallback.color;
        const nextCustomTheme = data.custom_theme && typeof data.custom_theme === "object"
          ? data.custom_theme
          : null;
        savedPreferences.current = {
          mode: nextMode,
          color: nextColor,
          customTheme: nextCustomTheme,
        };
        setMode(nextMode);
        setColor(nextColor);
        if (nextCustomTheme) setCustomPalette(nextCustomTheme);
        else resetCustomPalette();
      } catch {
        if (!mounted) return;
        savedPreferences.current = fallback;
        setSaveStatus("error");
        setSaveMessage("Preferensi gagal dimuat. Tema lokal tetap dapat digunakan.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void loadPreferences();
    return () => { mounted = false; };
  }, [resetCustomPalette, setColor, setCustomPalette, setMode]);

  const savePreferences = async () => {
    setSaving(true);
    setSaveMessage("");
    setSaveStatus(null);

    try {
      await updateThemePreferences({
        theme_mode: mode,
        theme_color: color,
        custom_theme: customPalette,
      });
      savedPreferences.current = {
        mode,
        color,
        customTheme: customPalette,
      };
      setSaveStatus("success");
      setSaveMessage("Perubahan berhasil disimpan.");
    } catch (error) {
      console.error("Gagal menyimpan preferensi:", error);
      setSaveStatus("error");
      setSaveMessage("Perubahan gagal disimpan. Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const cancelChanges = () => {
    const snapshot = savedPreferences.current;
    if (snapshot) {
      setMode(snapshot.mode);
      setColor(snapshot.color);
      if (snapshot.customTheme) setCustomPalette(snapshot.customTheme);
      else resetCustomPalette();
    }
    if (!embedded) router.push(backPath);
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center text-sm text-[var(--text-soft)]">
        <span className="mr-3 h-4 w-4 animate-spin rounded-full border-2 border-[var(--primary)] border-t-transparent" />
        Memuat preferensi...
      </div>
    );
  }

  return (
    <div className="w-full space-y-5 pb-28">
      <PreferencesSectionHeader
        icon={<Palette size={21} strokeWidth={1.8} />}
        title="Preferensi Tampilan"
        description="Sesuaikan tema dan warna tampilan aplikasi agar nyaman digunakan."
      />

      <AppearanceSection
        disabled={saving}
        showPreview={false}
        showThemeSummary
      />

      {saveMessage && (
        <div
          role={saveStatus === "success" ? "status" : "alert"}
          className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm ${
            saveStatus === "success"
              ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300"
              : "border-rose-500/20 bg-rose-500/5 text-rose-700 dark:text-rose-300"
          }`}
        >
          {saveStatus === "success" ? <CheckCircle2 size={17} className="mt-0.5 shrink-0" /> : <AlertCircle size={17} className="mt-0.5 shrink-0" />}
          <p>{saveMessage}</p>
        </div>
      )}

      <StickyActionCard
        icon={<Palette size={17} />}
        title="Simpan tampilan aplikasi"
        description="Simpan perubahan tema dan warna agar diterapkan pada akun Anda."
        className="w-full"
        actionsClassName="flex-col-reverse sm:flex-row [&>button]:w-full sm:[&>button]:w-auto"
        actions={
          <>
            {!embedded && (
              <ActionButton variant="outline" icon={ArrowLeft} disabled={saving} onClick={cancelChanges}>
                Batal
              </ActionButton>
            )}
            <ActionButton variant="primary" icon={Save} loading={saving} disabled={saving} onClick={() => void savePreferences()}>
              Simpan Perubahan
            </ActionButton>
          </>
        }
      />
    </div>
  );
}
