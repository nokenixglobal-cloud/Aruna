//============================================
// apps\web\app\admin\settings\preferences\page.tsx
//============================================

"use client";

import PreferencesPage from "@/shared/profile/preferences/PreferencesPage";

export default function AdminPreferences() {
  return (
    <PreferencesPage
      backPath="/admin/dashboard"
    />
  );
}