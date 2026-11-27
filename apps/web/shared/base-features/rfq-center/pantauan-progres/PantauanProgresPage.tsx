//=================================================================================
//apps\web\shared\base-features\rfq-center\pantauan-progres\PantauanProgresPage.tsx
//=================================================================================

"use client";

import RFQExecutionWorkspace from "../execution-shared/RFQExecutionWorkspace";
import type { PantauanProgresPageProps } from "./types/pantauan-progres.types";

/** Halaman khusus pemilik RFQ untuk memantau SPK dan progres penyedia. */
export default function PantauanProgresPage(props: PantauanProgresPageProps) {
  return <RFQExecutionWorkspace {...props} viewRole="OWNER" />;
}
