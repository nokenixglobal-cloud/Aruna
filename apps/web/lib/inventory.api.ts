//========================================
// D:\aruna\apps\web\lib\inventory.api.ts
//========================================

import api from '@/lib/axios';

export const InventoryAPI = {
  getStockHistory(params?: any) {
    return api.get('/inventory/stock-movements', { params });
  },

  stockIn(payload: any) {
    return api.post('/inventory/stock-in', payload);
  },

  stockOut(payload: any) {
    return api.post('/inventory/stock-out', payload);
  },

  stockAdjustment(payload: any) {
    return api.post('/inventory/stock-adjustment', payload);
  },

  stockOpname(payload: any) {
    return api.post('/inventory/stock-opname', payload);
  },

  importStock(payload: FormData) {
    return api.post('/inventory/stock-import', payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
