//=============================================
// apps\web\shared\unit-features\transactions\pages\TransactionsPage.tsx
//=============================================

"use client";

import type {
  TransactionsMode,
} from "../types/Transactions.types";

import Transactions from "../Transactions";

//======================================================
// TYPES
//======================================================

type Props = {
  mode: TransactionsMode;
  entityId: string;
};

//======================================================
// PAGE
//======================================================

export default function TransactionsPage({
  mode,
  entityId,
}: Props) {
  if (!entityId) {
    return null;
  }

  return (
    <Transactions
      mode={mode}
      entityId={entityId}
    />
  );
}