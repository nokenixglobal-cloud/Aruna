//========================================
//apps\web\app\profile\preferensi\page.tsx
//========================================
"use client";

import { useState } from "react";
import { Bell, Palette } from "lucide-react";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";
import NotificationsSettings from "./notifications/components/NotificationsSettings";
import PreferencesPage from "@/shared/profile/preferences/PreferencesPage";

type PreferenceSection = "notifications" | "appearance";

const sections = [
  { value: "notifications", label: "Notifikasi", icon: <Bell size={16} /> },
  { value: "appearance", label: "Tampilan & Sistem", icon: <Palette size={16} /> },
] as const;

export default function PreferensiPage() {
  const [activeSection, setActiveSection] = useState<PreferenceSection>("notifications");

  return (
    <div className="space-y-5 pb-8">
      <header className="px-1">
        <h1 className="text-base font-bold tracking-tight text-[var(--fg)] sm:text-lg">
          Preferensi Aplikasi
        </h1>
        <p className="mt-1 text-xs leading-5 text-[var(--text-soft)] sm:text-sm">
          Atur notifikasi, tampilan, dan pengalaman aplikasi Anda.
        </p>
      </header>

      <SegmentedControl<PreferenceSection>
        options={[...sections]}
        value={activeSection}
        onChange={setActiveSection}
        ariaLabel="Bagian preferensi aplikasi"
      />

      <section aria-label="Pengaturan notifikasi" hidden={activeSection !== "notifications"}>
        <NotificationsSettings embedded />
      </section>
      <section aria-label="Pengaturan tampilan dan sistem" hidden={activeSection !== "appearance"}>
        <PreferencesPage backPath="/profile/preferensi" embedded />
      </section>
    </div>
  );
}
