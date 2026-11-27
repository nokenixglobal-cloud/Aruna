//====================================================
// apps\web\app\dashboard\[contextUuid]\DashboardPage.tsx
//====================================================

"use client";

import WorkspacePage from "@/workspace/pages/WorkspacePage";

/* =====================================================
   TYPES
===================================================== */

interface DashboardPageProps {contextUuid: string;}

/* =====================================================
   COMPONENT
===================================================== */

export default function DashboardPage({
  contextUuid,
}: DashboardPageProps) {
  return (
    <WorkspacePage />
  );
}