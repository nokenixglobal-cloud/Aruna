// =======================================
// D:\aruna\apps\web\app\utils\file-url.ts
// =======================================

export const FILE_BASE_URL =
  process.env.NEXT_PUBLIC_FILE_URL ||
  (process.env.NODE_ENV === "production"
    ? "http://aruna.test:4000"
    : "http://localhost:4000");

// =======================
// COMPANY LOGO
// =======================
export const companyLogoUrl = (filename?: string | null) => {
  if (!filename) return "/placeholder/company.png";
  return `${FILE_BASE_URL}/uploads/company/${filename}`;
};

// =======================
// UNIT USAHA LOGO  ❗️PENTING
// FOLDER = unit-usaha
// =======================
export const unitLogoUrl = (filename?: string | null) => {
  if (!filename) return "/placeholder/unit.png";
  return `${FILE_BASE_URL}/uploads/unit-usaha/${filename}`;
};
