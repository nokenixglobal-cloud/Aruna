"use client";

import { useParams } from "next/navigation";
import { PantauanProgresPage } from "@/shared/base-features/rfq-center";

export default function TenantPantauanProgresDetailRoute() {
  const params = useParams<{ contextUuid: string; id: string }>();
  const contextUuid = String(params?.contextUuid ?? "").trim();
  return <PantauanProgresPage mode="TENANT" basePath={`/dashboard/${encodeURIComponent(contextUuid)}/rfq-center/pantauan-progres`} executionId={String(params?.id ?? "")}/>;
}
