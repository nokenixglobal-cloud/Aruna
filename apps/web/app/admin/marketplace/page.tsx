//======================================================
// apps\\web\\app\\admin\\marketplace\\page.tsx
//======================================================

import AdminMenuIndexPage from "../components/AdminMenuIndexPage";

export default function AdminMarketplacePage() {
  return (
    <AdminMenuIndexPage
      baseRoute="/admin/marketplace"
      title="Marketplace"
      subtitle="Kelola modul dan konfigurasi marketplace sesuai hak akses role Anda."
      icon="store"
    />
  );
}
