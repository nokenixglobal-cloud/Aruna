//=========================================
//D:\aruna\apps\web\app\utils\unitRoute.ts
//=========================================

// Mapping bidang_usaha dari database → folder dashboard yang sudah Tum buat

export const bidangToRoute = (bidang: string): string => {
  if (!bidang) return "/";

  const b = bidang.toLowerCase();

  if (["jasa-produksi", "produksi", "jasa produksi"].includes(b))
    return "/jasaproduksi";

  if (["kuliner", "food", "fnb"].includes(b))
    return "/kuliner";

  if (["retail", "toko-retail", "minimarket", "ritel"].includes(b))
    return "/retail";

  if (["rental", "rental-service", "rental service"].includes(b))
    return "/rentalservice";

  if (["finance", "keuangan", "akunting"].includes(b))
    return "/finance";

  // fallback
  return "/";
};
