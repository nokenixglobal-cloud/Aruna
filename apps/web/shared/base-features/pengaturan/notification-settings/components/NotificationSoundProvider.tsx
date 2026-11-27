//==============================================================================
//apps\web\shared\base-features\pengaturan\notification-settings\components\NotificationSoundProvider.tsx
//==============================================================================
"use client";

import { useEffect, useRef } from "react";
import { getUserPreferences } from "@/lib/api/user-preferences";
import type { NotificationSoundType } from "../utils/notification-sound";
import { playNotificationSound, unlockNotificationAudio } from "../utils/notification-sound";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");
const PREFERENCE_EVENT = "user-notification-sound-preferences:updated";

interface RecentNotification {
  id: string;
  is_read: boolean;
}

export default function NotificationSoundProvider({ children }: { children: React.ReactNode }) {
  const previousUnreadIds = useRef<Set<string> | null>(null);
  const preference = useRef<{ enabled: boolean; type: NotificationSoundType }>({ enabled: false, type: "soft_chime" });

  useEffect(() => {
    let mounted = true;
    let loading = false;

    const refresh = async () => {
      if (loading || document.visibilityState === "hidden") return;
      loading = true;
      try {
        const [notificationResponse, userPreferences] = await Promise.all([
          fetch(`${API_URL}/notifications/recent`, { credentials: "include", cache: "no-store" }),
          getUserPreferences(),
        ]);
        if (!notificationResponse.ok) return;
        const payload: unknown = await notificationResponse.json();
        if (!Array.isArray(payload) || !mounted) return;

        preference.current = {
          enabled: userPreferences.notification_sound_enabled,
          type: userPreferences.notification_sound_type,
        };
        const unreadIds = new Set(
          (payload as RecentNotification[])
            .filter((item) => item && !item.is_read && typeof item.id === "string")
            .map((item) => item.id),
        );
        const previous = previousUnreadIds.current;
        const hasNewUnread = previous !== null && [...unreadIds].some((id) => !previous.has(id));
        previousUnreadIds.current = unreadIds;
        if (hasNewUnread && preference.current.enabled) playNotificationSound(preference.current.type);
      } catch {
        // The dashboard remains usable if notification polling is temporarily unavailable.
      } finally {
        loading = false;
      }
    };

    const updateSoundPreference = (event: Event) => {
      const detail = (event as CustomEvent<{ enabled?: boolean; type?: NotificationSoundType }>).detail;
      if (typeof detail?.enabled === "boolean") preference.current.enabled = detail.enabled;
      if (detail?.type) preference.current.type = detail.type;
    };
    const unlockOnInteraction = () => unlockNotificationAudio();
    const refreshWhenVisible = () => { if (document.visibilityState === "visible") void refresh(); };

    document.addEventListener("pointerdown", unlockOnInteraction, { once: true, passive: true });
    document.addEventListener("visibilitychange", refreshWhenVisible);
    window.addEventListener(PREFERENCE_EVENT, updateSoundPreference);
    void refresh();
    const timer = window.setInterval(() => void refresh(), 12000);

    return () => {
      mounted = false;
      window.clearInterval(timer);
      document.removeEventListener("pointerdown", unlockOnInteraction);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.removeEventListener(PREFERENCE_EVENT, updateSoundPreference);
    };
  }, []);

  return children;
}

export { PREFERENCE_EVENT as NOTIFICATION_SOUND_PREFERENCE_EVENT };
