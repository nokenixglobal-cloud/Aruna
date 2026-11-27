//==========================================================================================
//apps\web\shared\base-features\rfq-center\pelaksanaan\components\ExecutionAddendaPanel.tsx
//==========================================================================================

"use client";

import type { ComponentProps } from "react";
import RFQExecutionAddendaSection from "../../execution-shared/components/RFQExecutionAddendaSection";

type Props = Omit<ComponentProps<typeof RFQExecutionAddendaSection>, "canCreate">;

/** Addendum yang diajukan Penyedia dari modul Pelaksanaan. */
export default function ExecutionAddendaPanel(props: Props) {
  return <RFQExecutionAddendaSection {...props} canCreate={props.isSupplier}/>;
}
