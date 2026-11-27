//=============================================================================================
//apps\web\shared\base-features\rfq-center\pantauan-progres\components\ProgressAddendaPanel.tsx
//=============================================================================================

"use client";

import type { ComponentProps } from "react";
import RFQExecutionAddendaSection from "../../execution-shared/components/RFQExecutionAddendaSection";

type Props = Omit<ComponentProps<typeof RFQExecutionAddendaSection>, "canCreate">;

/** Addendum yang diajukan Pemberi Kerja dari modul Pantauan Progres. */
export default function ProgressAddendaPanel(props: Props) {
  return <RFQExecutionAddendaSection {...props} canCreate={props.isOwner}/>;
}
