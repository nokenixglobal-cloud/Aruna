//====================================================================================
//apps\mobile\src\features\marketplace\notifications\services\notifications.service.ts
//====================================================================================
import { apiRequest } from '@/lib/api';
import type { MarketplaceNotification } from '../types/notification.types';

export async function fetchNotifications(token: string) {
  const data = await apiRequest<MarketplaceNotification[] | { data?: MarketplaceNotification[] }>('/notifications', token);
  return Array.isArray(data) ? data : data?.data ?? [];
}
export async function fetchUnreadNotificationCount(token: string) {
  const data = await apiRequest<{ count?: number }>('/notifications/unread', token);
  return Number(data?.count ?? 0);
}
export const markNotificationRead = (token: string, id: string) => apiRequest(`/notifications/read/${encodeURIComponent(id)}`, token, { method: 'PUT' });
export const markNotificationsRead = (token: string, ids: string[]) => apiRequest('/notifications/read-many', token, { method: 'PUT', body: JSON.stringify({ ids }) });
