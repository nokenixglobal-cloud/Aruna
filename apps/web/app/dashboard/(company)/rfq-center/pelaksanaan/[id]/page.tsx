//=====================================================================
//apps\web\app\dashboard\(company)\rfq-center\pelaksanaan\[id]\page.tsx
//=====================================================================
"use client";

import { useParams } from "next/navigation";
import { RFQExecutionPage } from "@/shared/base-features/rfq-center";

export default function CompanyRFQExecutionDetailRoute() {
  const params=useParams<{id:string}>();
  return <RFQExecutionPage mode="COMPANY" basePath="/dashboard/rfq-center/pelaksanaan" executionId={String(params?.id??"")}/>;
}
