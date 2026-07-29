//============================================================
// D:\aruna\apps\web\components\ui\common\NotificationIcon.tsx
//============================================================

"use client";

import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";

export default function NotificationIcon({
  count = 0,
  to = "/notifications",
}: {
  count?: number;
  to?: string;
}) {
  const router = useRouter();

  return (
    <button
      onClick={() => router.push(to)}
      className="p-2 rounded-lg hover:bg-white/10 transition relative"
      aria-label="Notifikasi"
    >
      <Bell size={20} />
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 text-[10px] bg-red-500 text-white rounded-full flex items-center justify-center">
          {count}
        </span>
      )}
    </button>
  );
}
