//=======================================
// D:\aruna\apps\web\hooks\useStockOut.ts
//=======================================

import { useState } from 'react';
import { InventoryAPI } from '@/lib/inventory.api';

export function useStockOut() {
  const [loading, setLoading] = useState(false);
  const submit = async (payload:any) => {
    setLoading(true);
    try { await InventoryAPI.stockOut(payload); }
    finally { setLoading(false); }
  };
  return { submit, loading };
}
