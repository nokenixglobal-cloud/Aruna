//=========================================================================
//apps\web\shared\base-features\rfq-center\pelaksanaan\RFQExecutionPage.tsx
//=========================================================================

"use client";

import RFQExecutionWorkspace from "../execution-shared/RFQExecutionWorkspace";
import type { RFQMode } from "../rfq-create/types/rfq.types";

export interface RFQExecutionPageProps {
  mode: RFQMode;
  basePath: string;
  executionId?: string;
  completedOnly?: boolean;
}

/** Workspace khusus penyedia / pelaksana pekerjaan. */
export default function RFQExecutionPage(props: RFQExecutionPageProps) {
  return <RFQExecutionWorkspace {...props} viewRole="SUPPLIER" />;
}
