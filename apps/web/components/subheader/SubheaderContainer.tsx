//==============================================================
// D:\aruna\apps\web\components\subheader\SubheaderContainer.tsx
//==============================================================

export default function SubheaderContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className="
        fixed top-16 left-0 right-0 z-40
        h-12 flex items-center
        bg-white/50 dark:bg-[#020617]/70
        backdrop-blur-2xl
        overflow-x-auto scrollbar-hide
      "
    >
      {/* Garis bawah */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-teal-400/40 dark:bg-teal-500/35" />

      {/* Container */}
      <div className="w-full max-w-screen-xl mx-auto px-6">
        <div className="flex items-center gap-6 min-w-max">
          {children}
        </div>
      </div>
    </div>
  );
}
