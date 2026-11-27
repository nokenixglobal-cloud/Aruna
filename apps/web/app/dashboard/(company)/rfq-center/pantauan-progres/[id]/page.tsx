"use client";

import { useParams } from "next/navigation";
import { PantauanProgresPage } from "@/shared/base-features/rfq-center";

export default function CompanyPantauanProgresDetailRoute() {
  const params = useParams<{ id: string }>();
  return <PantauanProgresPage mode="COMPANY" basePath="/dashboard/rfq-center/pantauan-progres" executionId={String(params?.id ?? "")}/>;
}
