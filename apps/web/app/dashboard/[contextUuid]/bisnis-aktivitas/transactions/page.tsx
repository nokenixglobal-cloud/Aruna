//=============================================
//apps\web\app\dashboard\[contextUuid]\bisnis-aktivitas\transactions\page.tsx
//=============================================

"use client";
import { useParams } from "next/navigation";
import { useDashboard } from "@/app/dashboard/_core";
import TransactionsPage from "@/shared/unit-features/transactions/pages/TransactionsPage";
//======================================================
// PAGE
//======================================================

export default function Page() {
  const params =
    useParams<{
      contextUuid: string;
    }>();

  const {
    tenant,
    activeUnit,
  } = useDashboard();

  const contextUuid =
    String(
      params?.contextUuid ?? "",
    ).trim();

  if (!contextUuid) {
    return null;
  }

  //====================================================
  // TENANT
  //====================================================

  if (
    tenant?.id ===
    contextUuid
  ) {
    return (
      <TransactionsPage
        mode="TENANT"
        entityId={
          contextUuid
        }
      />
    );
  }

  //====================================================
  // UNIT
  //====================================================

  if (
    activeUnit?.id ===
    contextUuid
  ) {
    return (
      <TransactionsPage
        mode="UNIT"
        entityId={
          contextUuid
        }
      />
    );
  }

  return null;
}