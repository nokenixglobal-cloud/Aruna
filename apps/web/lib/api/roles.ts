//===================================
// D:\aruna\apps\web\lib\api\roles.ts
//===================================

import axios from '@/lib/axios';

export const RolesAPI = {
  list: () => axios.get('/pengaturan/roles').then(r => r.data),
  create: (data: any) =>
    axios.post('/pengaturan/roles', data).then(r => r.data),
  update: (id: string, data: any) =>
    axios.put(`/pengaturan/roles/${id}`, data).then(r => r.data),
  toggle: (id: string) =>
    axios.patch(`/pengaturan/roles/${id}/toggle`).then(r => r.data),
  remove: (id: string) =>
    axios.delete(`/pengaturan/roles/${id}`).then(r => r.data),
};
