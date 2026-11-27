//===============================================
// apps\web\app\profile\(akun-saya)\help\page.tsx
//===============================================

"use client";

import Link from "next/link";
import { ChevronRight, FileText, MessageCircle } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";

const helpItems = [
  {
    title: "Pusat Bantuan",
    description: "Temukan jawaban untuk pertanyaan yang sering diajukan.",
    detail: "FAQ dan panduan",
    icon: FileText,
    href: "/help/faq",
  },
  {
    title: "Hubungi Customer Service",
    description: "Dapatkan bantuan langsung dari tim layanan pelanggan.",
    detail: "Bantuan pelanggan",
    icon: MessageCircle,
    href: "/help/contact",
  },
];

export default function HelpPage() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold tracking-tight text-[var(--fg)]">
          Bantuan dan Dukungan
        </h2>
        <p className="mt-1 text-sm leading-6 text-[var(--text-soft)]">
          Temukan informasi atau hubungi tim kami jika Anda membutuhkan bantuan.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {helpItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2"
            >
              <GlassCard className="flex h-full min-h-[184px] flex-col p-5 transition-colors duration-200 group-hover:border-[var(--brand-primary)]/40 sm:p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--brand-primary)]">
                    <Icon size={21} strokeWidth={1.8} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-[var(--fg)]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-[var(--text-soft)]">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-4 mt-5">
                  <span className="text-xs font-medium text-[var(--text-soft)]">
                    {item.detail}
                  </span>
                  <ChevronRight
                    size={17}
                    className="shrink-0 text-[var(--text-soft)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--brand-primary)]"
                  />
                </div>
              </GlassCard>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
