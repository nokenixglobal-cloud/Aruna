//=============================================
// D:\aruna\apps\web\app\(public)\help\page.tsx
//=============================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import { HelpCircle, MessageCircle, FileText } from "lucide-react";

export default function HelpPage() {
  const items = [
    {
      title: "Pusat Bantuan",
      desc: "Temukan jawaban dari pertanyaan umum.",
      icon: FileText,
      href: "/help/faq",
    },
    {
      title: "Hubungi CS",
      desc: "Butuh bantuan langsung dari tim kami.",
      icon: MessageCircle,
      href: "/help/contact",
    },
  ];

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <a key={item.title} href={item.href}>
            <GlassCard className="p-6 flex items-start gap-4 hover:scale-[1.02] transition">
              <Icon className="text-emerald-500" size={22} />
              <div>
                <h3 className="font-semibold text-lg">{item.title}</h3>
                <p className="text-sm text-neutral-500">{item.desc}</p>
              </div>
            </GlassCard>
          </a>
        );
      })}
    </div>
  );
}
