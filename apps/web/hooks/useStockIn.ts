//======================================
// D:\aruna\apps\web\hooks\useStockIn.ts
//======================================

import { useState } from 'react';
import { InventoryAPI } from '@/lib/inventory.api';

export function useStockIn() {
  const [loading, setLoading] = useState(false);

  const submit = async (payload: any) => {
    setLoading(true);
    try {
      await InventoryAPI.stockIn(payload);
    } finally {
      setLoading(false);
    }
  };

  return { submit, loading };
}
