"use client";

import { RFQExecutionPage } from "@/shared/base-features/rfq-center";

export default function CompanyRFQCompletedRoute() {
  return <RFQExecutionPage mode="COMPANY" basePath="/dashboard/rfq-center/pelaksanaan" completedOnly />;
}
