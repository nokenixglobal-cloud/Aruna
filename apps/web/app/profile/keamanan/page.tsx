//======================================
//apps\web\app\profile\keamanan\page.tsx 
//======================================
"use client";

import { useState } from "react";
import { AlertTriangle, Monitor, ShieldCheck } from "lucide-react";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";
import SecuritySettings from "./security/components/SecuritySettings";
import SessionsSettings from "./sessions/components/SessionsSettings";
import DangerZoneSettings from "./danger-zone/components/DangerZoneSettings";

type SecuritySection = "security" | "sessions" | "danger";

const sections = [
  { value: "security", label: "Keamanan Akun", icon: <ShieldCheck size={15} /> },
  { value: "sessions", label: "Sesi Login", icon: <Monitor size={15} /> },
  { value: "danger", label: "Zona Berbahaya", icon: <AlertTriangle size={15} /> },
] as const;

export default function KeamananPage() {
  const [activeSection, setActiveSection] = useState<SecuritySection>("security");

  return (
    <div className="space-y-5 pb-8">
      <header className="px-1">
        <h1 className="text-base font-bold tracking-tight text-[var(--fg)] sm:text-lg">
          Keamanan &amp; Privasi
        </h1>
        <p className="mt-1 text-xs leading-5 text-[var(--text-soft)] sm:text-sm">
          Kelola perlindungan akun, sesi login, dan tindakan sensitif.
        </p>
      </header>

      <SegmentedControl<SecuritySection>
        options={[...sections]}
        value={activeSection}
        onChange={setActiveSection}
        ariaLabel="Bagian keamanan akun"
        size="sm"
      />

      <section aria-label="Pengaturan keamanan akun" hidden={activeSection !== "security"}>
        <SecuritySettings embedded />
      </section>
      <section aria-label="Sesi login" hidden={activeSection !== "sessions"}>
        <SessionsSettings embedded />
      </section>
      <section aria-label="Zona berbahaya" hidden={activeSection !== "danger"}>
        <DangerZoneSettings />
      </section>
    </div>
  );
}
