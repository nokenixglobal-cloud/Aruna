//===================================================================================================
//apps\web\shared\base-features\rfq-center\execution-shared\components\RFQExecutionAddendaSection.tsx
//===================================================================================================

"use client";

import type { RFQExecutionChange, RFQExecutionRecord, RFQExecutionAddendum, RFQExecutionScopeItem } from "../types/rfq-execution.types";
import RFQExecutionAddendaCard, { type RFQExecutionAddendumPayload } from "./RFQExecutionAddendaCard";
import RFQExecutionTimeAddendumCard from "./RFQExecutionTimeAddendumCard";

export interface RFQExecutionAddendaSectionProps {
  execution: RFQExecutionRecord;
  requests: RFQExecutionChange[];
  addenda: RFQExecutionAddendum[];
  scopeItems: RFQExecutionScopeItem[];
  currentTotal: number | string;
  ppnRate: number | string;
  isOwner: boolean;
  isSupplier: boolean;
  saving: boolean;
  onCreateVolume: (payload: RFQExecutionAddendumPayload, images: File[]) => Promise<boolean>;
  onRespondVolume: (id: string, status: "ACCEPTED" | "REJECTED", note?: string) => Promise<boolean>;
  onDownloadVolume: (id: string) => Promise<void>;
  onCreateTime: (data: FormData) => Promise<boolean>;
  onRespondTime: (id: string, status: "APPROVED" | "REJECTED") => void;
}

/** Shared cards keep volume/time addendum layouts identical in both role modules. */
export default function RFQExecutionAddendaSection({
  execution, requests, addenda, scopeItems, currentTotal, ppnRate, isOwner, isSupplier, saving,
  canCreate, onCreateVolume, onRespondVolume, onDownloadVolume, onCreateTime, onRespondTime,
}: RFQExecutionAddendaSectionProps & { canCreate: boolean }) {
  return <div className="space-y-4">
    <RFQExecutionAddendaCard addenda={addenda} scopeItems={scopeItems} currentTotal={currentTotal} ppnRate={ppnRate} isOwner={isOwner} isSupplier={isSupplier} canCreate={canCreate} saving={saving} onCreate={onCreateVolume} onRespond={onRespondVolume} onDownload={onDownloadVolume}/>
    <RFQExecutionTimeAddendumCard execution={execution} requests={requests} saving={saving} canCreate={canCreate} onCreate={onCreateTime} onRespond={onRespondTime}/>
  </div>;
}
