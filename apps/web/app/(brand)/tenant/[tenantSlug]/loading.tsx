//=====================================================
// apps\web\app\(brand)\tenant\[tenantSlug]\loading.tsx
//=====================================================
export default function TenantLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 animate-pulse space-y-6">
      <div className="h-48 bg-gray-200 rounded-xl" />
      <div className="h-6 w-1/3 bg-gray-200 rounded" />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-56 bg-gray-200 rounded-xl"
          />
        ))}
      </div>
    </div>
  );
}
