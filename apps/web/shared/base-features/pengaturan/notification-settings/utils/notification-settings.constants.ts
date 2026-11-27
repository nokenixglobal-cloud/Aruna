//==============================================================================
//apps\web\shared\base-features\pengaturan\notification-settings\utils\notification-settings.constants.ts
//==============================================================================
import type { BusinessNotificationSourceKey } from "../types/notification-settings.types";

export const BUSINESS_NOTIFICATION_SOURCE_META: Record<
  BusinessNotificationSourceKey,
  { title: string; description: string }
> = {
  transaksi: {
    title: "Transaksi & Pesanan",
    description: "Pembaruan pesanan, pembayaran, penawaran ongkir, dan pengiriman untuk bisnis ini.",
  },
  chat: {
    title: "Pesan & Chat",
    description: "Pesan baru dan percakapan yang melibatkan anggota bisnis ini.",
  },
  promo: {
    title: "Promo & Informasi",
    description: "Informasi promosi dan pengumuman yang dikirim kepada anggota bisnis.",
  },
  system: {
    title: "Sistem & Keamanan",
    description: "Pemberitahuan sistem dan keamanan yang berkaitan dengan aktivitas bisnis.",
  },
};

export const BUSINESS_NOTIFICATION_SOURCE_KEYS = Object.keys(
  BUSINESS_NOTIFICATION_SOURCE_META,
) as BusinessNotificationSourceKey[];

export function formatBusinessNotificationDate(value?: string | null) {
  if (!value) return "Belum pernah diubah";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Waktu tidak tersedia";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
