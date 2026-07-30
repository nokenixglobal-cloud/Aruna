//=================================================
// apps\web\app\(public)\rfq-center\[id]\layout.tsx
//=================================================

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  FileSignature,
  Briefcase,
  BarChart3,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import QuickAction from "@/components/ui/buttons/QuickAction";

export default function RFQDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const steps = [
    { name: "Overview", href: "", icon: LayoutDashboard },
    { name: "Penawaran", href: "penawaran", icon: MessageSquare },
    { name: "Negosiasi", href: "negosiasi", icon: FileSignature },
    { name: "Kontrak", href: "kontrak", icon: Briefcase },
    { name: "Pelaksanaan", href: "pelaksanaan", icon: BarChart3 },
    { name: "Selesai", href: "selesai", icon: CheckCircle2 },
  ];

  const id = pathname.split("/")[2]; // ambil id RFQ dari URL

  const isActive = (path: string) =>
    pathname === `/rfq-center/${id}/${path}` ||
    pathname === `/rfq-center/${id}` && path === "";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white dark:from-neutral-950 dark:to-black">

      <section className="max-w-[1536px] mx-auto px-8 py-8 flex gap-8">

        {/* ================= SIDEBAR ================= */}
        <aside className="w-64 shrink-0">
          <div
            className="
              rounded-2xl p-4 space-y-2
              bg-white/70 dark:bg-white/5
              backdrop-blur-xl
              border border-slate-200/70 dark:border-white/10
            "
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-2 mb-2">
              Proses RFQ
            </p>

            {steps.map((step) => {
              const Icon = step.icon;
              const href = step.href
                ? `/rfq-center/${id}/${step.href}`
                : `/rfq-center/${id}`;

              const active = isActive(step.href);

              return (
                <Link
                  key={step.name}
                  href={href}
                  className={`
                    flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition-all
                    ${
                      active
                        ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                        : "text-slate-600 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-white/10"
                    }
                  `}
                >
                  <div
                    className={`
                      w-7 h-7 flex items-center justify-center rounded-lg
                      ${
                        active
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-200 dark:bg-neutral-800"
                      }
                    `}
                  >
                    <Icon size={15} />
                  </div>
                  {step.name}
                </Link>
              );
            })}
          </div>
        </aside>

        {/* ================= CONTENT ================= */}
        <main className="flex-1 space-y-6">

          {/* ===== HEADER KONTEXT RFQ ===== */}
          <div className="flex justify-between items-center">
            <PageHeader
              title={`Detail RFQ #${id}`}
              subtitle="Kelola proses RFQ dari penawaran sampai selesai"
              className="!mb-0"
            />

            <QuickAction
              icon={ArrowLeft}
              label="Kembali"
              onClick={() => router.push("/rfq-center")}
            />
          </div>

          {children}

        </main>

      </section>
    </div>
  );
}
