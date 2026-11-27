//======================================================================================
//apps\web\shared\base-features\rfq-center\rfq-overview\services\rfq-overview.service.ts
//======================================================================================
import { getManagedRFQs } from "../../rfq-management/services/rfq-management.service";
import { mapManagedRFQ } from "../../rfq-management/utils/rfq-management.utils";
import { getRFQNegotiations } from "../../negosiasi/services/rfq-negotiation.service";
import { listExecutions } from "../../execution-shared/services/rfq-execution.service";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { RFQOverviewData } from "../types/rfq-overview.types";

export async function loadRFQOverview(mode: RFQMode): Promise<RFQOverviewData> {
  const [rfqResult, negotiationResult, executionResult] = await Promise.allSettled([
    getManagedRFQs(mode),
    getRFQNegotiations(mode),
    listExecutions(mode),
  ]);

  const warnings: string[] = [];
  const rfqs = rfqResult.status === "fulfilled"
    ? rfqResult.value.map(mapManagedRFQ)
    : (warnings.push("Ringkasan RFQ belum dapat dimuat."), []);
  const negotiations = negotiationResult.status === "fulfilled"
    ? negotiationResult.value.items ?? []
    : (warnings.push("Ringkasan negosiasi belum dapat dimuat."), []);
  const executions = executionResult.status === "fulfilled"
    ? executionResult.value ?? []
    : (warnings.push("Ringkasan pelaksanaan belum dapat dimuat."), []);

  return { rfqs, negotiations, executions, warnings };
}
