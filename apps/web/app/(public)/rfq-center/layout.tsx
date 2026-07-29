//=====================================================
// D:\aruna\apps\web\app\(public)\rfq-center\layout.tsx
//=====================================================

"use client";

export default function RFQLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white dark:from-neutral-950 dark:to-black">
      <section className="max-w-[1536px] mx-auto px-8 py-8">
        {children}
      </section>
    </div>
  );
}
