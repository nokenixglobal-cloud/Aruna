//============================================
// apps\web\app\(public)\rfq-center\layout.tsx
//============================================

"use client";

export default function RFQLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white dark:from-neutral-950 dark:to-black">
      <section className="mx-auto w-full max-w-[1440px] px-2 py-8 sm:px-4 lg:px-6">
        {children}
      </section>
    </div>
  );
}
