//=========================================================================================
//apps\web\shared\base-features\rfq-center\pantauan-progres\types\pantauan-progres.types.ts
//=========================================================================================

import type { RFQMode } from "../../rfq-create/types/rfq.types";

export interface PantauanProgresPageProps {
  mode: RFQMode;
  basePath: string;
  executionId?: string;
}
