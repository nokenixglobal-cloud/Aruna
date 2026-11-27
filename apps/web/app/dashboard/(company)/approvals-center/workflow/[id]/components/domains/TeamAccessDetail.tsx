//=======================================================================================================
//apps\web\app\dashboard\(company)\approvals-center\workflow\[id]\components\domains\TeamAccessDetail.tsx
//=======================================================================================================
import GlassCard from '@/components/ui/cards/GlassCard';
import type { Approval } from '../../../types/approval.types';

export default function TeamAccessDetail({ approval }: { approval: Approval }) {
  const request = approval.business_data;
  if (!request) {
    return <GlassCard className="p-4 text-sm text-[var(--text-muted)]">Detail perubahan akses tidak tersedia.</GlassCard>;
  }

  const permissionConfig = Array.isArray(request.permissions)
    ? { company: request.permissions, units: [] }
    : {
        company: Array.isArray(request.permissions?.company) ? request.permissions.company : [],
        units: Array.isArray(request.permissions?.units) ? request.permissions.units : [],
      };
  const rows = [
    ['Nama karyawan', request.manpower_name],
    ['Email', request.email],
    ['Jabatan', request.jabatan_name],
    ['Role Company', request.company_role_name],
    ['Jenis perubahan', request.action === 'create' ? 'Pemberian akses' : 'Perubahan akses'],
  ];

  return (
    <GlassCard className="space-y-4 p-4">
      <div>
        <h2 className="text-sm font-semibold text-[var(--fg)]">Perubahan Pengguna & Akses</h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">Role dan izin menu yang akan diterapkan setelah permintaan disetujui.</p>
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-2">
            <dt className="text-[10px] font-medium text-[var(--text-muted)]">{label}</dt>
            <dd className="mt-1 break-words text-xs font-semibold text-[var(--fg)]">{value || '—'}</dd>
          </div>
        ))}
      </dl>
      <div>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">Izin menu yang diminta</p>
        {!permissionConfig.company.length && !permissionConfig.units.some((unit: any) => unit.permission_keys?.length) ? (
          <p className="text-xs text-[var(--text-muted)]">Tidak ada izin menu tambahan yang dipilih.</p>
        ) : (
          <div className="space-y-3">
            {!!permissionConfig.company.length && <PermissionList title="Company" permissions={permissionConfig.company} />}
            {permissionConfig.units.map((unit: any) => unit.permission_keys?.length ? (
              <PermissionList key={unit.unit_id} title={unit.unit_name || 'Unit Usaha'} permissions={unit.permission_keys} />
            ) : null)}
          </div>
        )}
      </div>
    </GlassCard>
  );
}

function PermissionList({ title, permissions }: { title: string; permissions: string[] }) {
  return <div>
    <p className="mb-1.5 text-[10px] font-semibold text-[var(--fg)]">{title}</p>
    <div className="flex flex-wrap gap-1.5">
      {permissions.map((permission) => <span key={permission} className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-2.5 py-1 text-[10px] font-medium text-[var(--fg)]">{permission}</span>)}
    </div>
  </div>;
}
