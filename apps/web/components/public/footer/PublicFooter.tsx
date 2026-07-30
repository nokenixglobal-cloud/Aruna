//===================================================
// apps\web\components\public\footer\PublicFooter.tsx
//===================================================

export default function PublicFooter() {
  return (
    <footer
      className="
        bg-white dark:bg-neutral-950
        border-t border-gray-200 dark:border-neutral-800
        transition-colors
      "
    >
      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* ================= TOP MINI BRAND ================= */}
        <div className="text-center mb-8">
          <p className="text-xs font-semibold text-gray-700 dark:text-neutral-300">
            PT. Aruna Nokenix Global
          </p>
          <p className="text-[11px] text-gray-500 dark:text-neutral-400 mt-1">
            “tageline apk”
          </p>
        </div>

        {/* ================= SUPPORT TEXT ================= */}
        <div className="text-center mb-6">
          <p className="text-sm font-semibold text-gray-800 dark:text-neutral-200">
            Didukung oleh :
          </p>
        </div>

        {/* ================= KADIN LOGOS (2 SIDE BY SIDE) ================= */}
        <div className="flex justify-center mb-6">
          <div className="flex items-center gap-8">
            {/* KADIN INDONESIA */}
            <img
              src="/sponsor/kadin-ind.png"
              alt="KADIN Indonesia"
              className="h-14 object-contain"
            />

            {/* KADIN PAPUA BARAT DAYA */}
            <img
              src="/sponsor/kadin-pbd.png"
              alt="KADIN Papua Barat Daya"
              className="h-14 object-contain"
            />
          </div>
        </div>

        {/* ================= SINGLE REDACTION ================= */}
        <p className="text-xs font-semibold text-center text-gray-700 dark:text-neutral-300 mb-8">
          Mitra strategis dalam pengembangan ekosistem usaha dan ekonomi daerah
        </p>
        {/* ================= PARTNERS ================= */}
        <div
          className="
            flex flex-wrap justify-center items-center gap-8
            opacity-90 dark:opacity-80
          "
        >
          <img src="/sponsor/mandiri-logo.png" alt="Bank Mandiri" className="h-8 object-contain" />
          <img src="/sponsor/bri-logo.png" alt="Bank BRI" className="h-8 object-contain" />
          <img src="/sponsor/bni-logo.png" alt="Bank BNI" className="h-8 object-contain" />
          <img src="/sponsor/bca-logo.png" alt="Bank BCA" className="h-8 object-contain" />
          <img src="/sponsor/permata-logo.png" alt="Bank Permata" className="h-8 object-contain" />
        </div>

      </div>
    </footer>
  );
}