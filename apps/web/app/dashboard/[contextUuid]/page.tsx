//======================================================
// apps/web/app/dashboard/[contextUuid]/page.tsx
//======================================================

import { notFound } from "next/navigation";
import DashboardPage from "./DashboardPage";

/* =====================================================
   TYPES
===================================================== */

interface PageProps {
  params: Promise<{
    contextUuid: string;
  }>;
}

/* =====================================================
   PAGE
===================================================== */

export default async function Page({
  params,
}: PageProps) {
  const { contextUuid } = await params;

  if (!contextUuid) {
    notFound();
  }

  return (
    <DashboardPage
      contextUuid={contextUuid}
    />
  );
}