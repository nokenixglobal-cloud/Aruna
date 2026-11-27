//=====================================
// apps\\web\\app\\admin\\master\\page.tsx
//=====================================

import AdminMenuIndexPage from "../components/AdminMenuIndexPage";

export default function AdminSettingsPage() {
  return (
    <AdminMenuIndexPage
      baseRoute="/admin/master"
      title="Master Sistem"
      subtitle="Kelola data dasar dan layanan sistem yang tersedia sesuai hak akses role Anda."
      icon="database"
    />
  );
}
