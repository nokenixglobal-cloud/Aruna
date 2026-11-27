//=======================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\kontrak-dokumen\screens\ContractsScreen.tsx
//=======================================================================================
'use client';

import { useMemo, useState } from 'react';
import { AlertCircle, BriefcaseBusiness, CalendarClock, Eye, FileCheck2, FileText, Search, Users } from 'lucide-react';
import ActionButton from '@/components/ui/buttons/ActionButton';
import SummaryCard from '@/components/ui/cards/SummaryCard';
import PageHeader from '@/components/ui/common/PageHeader';
import DataTable, { type DataTableColumn } from '@/components/ui/forms/DataTable';
import TextInput from '@/components/ui/forms/TextInput';
import BaseModal from '@/components/modals/BaseModal';
import { useDashboard } from '@/app/dashboard/_core';
import { ContractEmployeeDetailDrawer } from '../components/ContractEmployeeDetailDrawer';
import { ContractFormDrawer } from '../components/ContractFormDrawer';
import { ContractStatusBadge } from '../components/ContractStatusBadge';
import { useContracts } from '../hooks/useContracts';
import { createContract, updateContract } from '../services/contractService';
import type { ContractEmployeeRow, ContractFormValues, EmployeeContract } from '../types/contract';
import { CONTRACT_TYPE_LABELS, formatContractDate } from '../utils/contract';

function contractPriority(contract: EmployeeContract) {
  const priorities: Record<EmployeeContract['display_status'], number> = {
    active: 0,
    scheduled: 1,
    draft: 2,
    expired: 3,
    terminated: 4,
  };
  return priorities[contract.display_status];
}

function sortContractHistory(contracts: EmployeeContract[]) {
  return [...contracts].sort((left, right) =>
    contractPriority(left) - contractPriority(right)
    || right.start_date.localeCompare(left.start_date)
    || right.updated_at.localeCompare(left.updated_at),
  );
}

function employeeRows(employees: ReturnType<typeof useContracts>['employees'], contracts: EmployeeContract[]): ContractEmployeeRow[] {
  const grouped = new Map<string, EmployeeContract[]>();
  for (const contract of contracts) {
    if (!contract.manpower_id) continue;
    grouped.set(contract.manpower_id, [...(grouped.get(contract.manpower_id) ?? []), contract]);
  }

  const knownManpowerIds = new Set(employees.map((employee) => employee.id));
  const rows = employees
    .map<ContractEmployeeRow | null>((employee) => {
      const history = sortContractHistory(grouped.get(employee.id) ?? []);
      if (employee.employment_status !== 'active' && history.length === 0) return null;
      return {
        id: employee.id,
        manpower_id: employee.id,
        employee,
        employee_name: employee.employee_name,
        jabatan_name: employee.jabatan_name ?? null,
        placement_name: employee.placement_name ?? null,
        employment_status: employee.employment_status,
        contracts: history,
        latest_contract: history[0] ?? null,
      };
    })
    .filter((row): row is ContractEmployeeRow => row !== null);

  const archivedGroups = new Map<string, EmployeeContract[]>();
  for (const contract of contracts) {
    if (contract.manpower_id && knownManpowerIds.has(contract.manpower_id)) continue;
    const nameKey = [contract.employee_name, contract.jabatan_name, contract.placement_name]
      .map((value) => String(value ?? '').trim().toLocaleLowerCase('id-ID'))
      .join('|') || contract.id;
    archivedGroups.set(nameKey, [...(archivedGroups.get(nameKey) ?? []), contract]);
  }

  for (const [nameKey, history] of archivedGroups) {
    const sortedHistory = sortContractHistory(history);
    const latest = sortedHistory[0];
    rows.push({
      id: `archive:${nameKey}`,
      manpower_id: null,
      employee: null,
      employee_name: latest.employee_name,
      jabatan_name: latest.jabatan_name,
      placement_name: latest.placement_name,
      employment_status: 'archived',
      contracts: sortedHistory,
      latest_contract: latest,
    });
  }

  return rows.sort((left, right) => {
    const statusOrder = { active: 0, inactive: 1, archived: 2 };
    return statusOrder[left.employment_status] - statusOrder[right.employment_status]
      || left.employee_name.localeCompare(right.employee_name, 'id');
  });
}

export function ContractsScreen() {
  const { company } = useDashboard();
  const data = useContracts();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<EmployeeContract | null>(null);
  const [initialEmployeeId, setInitialEmployeeId] = useState('');
  const [selectedRow, setSelectedRow] = useState<ContractEmployeeRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ title: string; message: string } | null>(null);
  const [search, setSearch] = useState('');

  const rows = useMemo(() => employeeRows(data.employees, data.contracts), [data.employees, data.contracts]);
  const noActiveContractCount = rows.filter((row) =>
    row.employment_status === 'active'
    && (!row.latest_contract || !['active', 'scheduled'].includes(row.latest_contract.display_status)),
  ).length;

  const filteredRows = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('id-ID');
    if (!query) return rows;
    return rows.filter((row) => [
      row.employee_name,
      row.jabatan_name,
      row.placement_name,
      ...row.contracts.flatMap((contract) => [
        contract.title,
        contract.contract_number,
        CONTRACT_TYPE_LABELS[contract.contract_type],
      ]),
    ].some((value) => String(value ?? '').toLocaleLowerCase('id-ID').includes(query)));
  }, [rows, search]);

  const openCreate = (employeeId = '') => {
    setSelectedRow(null);
    setEditing(null);
    setInitialEmployeeId(employeeId);
    setFormOpen(true);
  };

  const openEdit = (contract: EmployeeContract) => {
    setSelectedRow(null);
    setEditing(contract);
    setInitialEmployeeId('');
    setFormOpen(true);
  };

  const save = async (values: ContractFormValues, contractId?: string) => {
    setSaving(true);
    try {
      const response = contractId
        ? await updateContract(contractId, values)
        : await createContract(values);
      setFormOpen(false);
      setEditing(null);
      setInitialEmployeeId('');
      await data.reload();
      setFeedback({ title: 'Kontrak tersimpan', message: `${response.message} Nomor: ${response.data.contract_number}.` });
    } catch (cause) {
      setFeedback({ title: 'Kontrak gagal disimpan', message: cause instanceof Error ? cause.message : 'Terjadi kesalahan saat menyimpan kontrak.' });
    } finally {
      setSaving(false);
    }
  };

  const openContractPreview = async (contract: EmployeeContract) => {
    const pdfTab = window.open('', '_blank');
    if (!pdfTab) {
      setFeedback({ title: 'Pratinjau PDF', message: 'Tab pratinjau diblokir browser. Izinkan pop-up untuk aplikasi ini, lalu coba lagi.' });
      return;
    }

    pdfTab.document.open();
    pdfTab.document.write('<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Menyiapkan dokumen kontrak</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f6fa;color:#243b67;font:500 14px Arial,sans-serif}.loading{padding:24px 30px;border:1px solid #e1e7f0;border-radius:16px;background:#fff}.dot{display:inline-block;width:7px;height:7px;margin-right:10px;border-radius:50%;background:#537bb5}</style></head><body><div class="loading"><span class="dot"></span>Menyiapkan pratinjau dokumen kontrak…</div></body></html>');
    pdfTab.document.close();

    try {
      const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api').replace(/\/api\/?$/i, '');
      const rawLogo = company?.company_logo?.trim();
      const companyLogoUrl = rawLogo
        ? rawLogo.startsWith('http') ? rawLogo : `${apiBase}/uploads/company-logo/${rawLogo}`
        : null;
      const { createContractPdf } = await import('../utils/contractPdf');
      const pdf = await createContractPdf({
        contract,
        companyName: company?.company_name || 'Company',
        companyAddress: company?.company_address,
        companyTagline: company?.tagline,
        companyLogoUrl,
      });
      const pdfUrl = URL.createObjectURL(pdf);
      pdfTab.location.href = pdfUrl;
      window.setTimeout(() => URL.revokeObjectURL(pdfUrl), 10 * 60 * 1000);
    } catch (cause) {
      pdfTab.close();
      setFeedback({
        title: 'Pratinjau PDF gagal',
        message: cause instanceof Error
          ? `Dokumen kontrak belum dapat dibuat: ${cause.message}`
          : 'Dokumen kontrak belum dapat dibuat. Muat ulang halaman lalu coba lagi.',
      });
    }
  };

  const columns: DataTableColumn<ContractEmployeeRow>[] = [
    { key: 'number', label: 'No', width: 48, align: 'center', render: (_row, index) => index + 1 },
    { key: 'employee_name', label: 'Karyawan', width: '20%', render: (row) => <div><p className="font-semibold text-[var(--fg)]">{row.employee_name}</p><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">{row.employment_status === 'active' ? 'Karyawan aktif' : row.employment_status === 'inactive' ? 'Sudah keluar' : 'Arsip Manpower'}</p></div> },
    { key: 'jabatan_name', label: 'Jabatan', width: '14%', render: (row) => row.jabatan_name || '—' },
    { key: 'placement_name', label: 'Penempatan', width: '15%', render: (row) => row.placement_name || 'Kantor Pusat' },
    { key: 'contract', label: 'Kontrak Terbaru', width: '20%', render: (row) => row.latest_contract ? <div><p className="font-medium text-[var(--fg)]">{row.latest_contract.title}</p><p className="text-[10px] text-[var(--text-soft)]">{CONTRACT_TYPE_LABELS[row.latest_contract.contract_type]}{row.latest_contract.contract_number ? ` · ${row.latest_contract.contract_number}` : ''}</p></div> : <span className="text-[11px] text-[var(--text-soft)]">Belum ada kontrak</span> },
    { key: 'period', label: 'Masa Berlaku', width: 155, render: (row) => row.latest_contract ? <span className="whitespace-nowrap text-[11px]">{formatContractDate(row.latest_contract.start_date)} – {formatContractDate(row.latest_contract.end_date)}</span> : <span className="text-[11px] text-[var(--text-soft)]">—</span> },
    { key: 'status', label: 'Status', width: 135, render: (row) => row.latest_contract ? <ContractStatusBadge status={row.latest_contract.display_status} /> : <span className="inline-flex whitespace-nowrap rounded-full border border-[var(--warning)]/20 bg-[var(--warning)]/10 px-2.5 py-1 text-[10px] font-semibold text-[var(--warning)]">Belum berkontrak</span> },
    { key: 'documents', label: 'Dokumen', width: 105, align: 'center', render: (row) => {
      const documentCount = row.contracts.reduce((total, contract) => total + (contract.documents?.length || (contract.has_document ? 1 : 0)), 0);
      return <span className="inline-flex items-center justify-center gap-1.5 text-[10px] text-[var(--text-soft)]"><FileText size={13} className={documentCount ? 'text-[var(--primary)]' : ''} />{documentCount ? `${documentCount} file` : 'Belum ada'}</span>;
    } },
  ];

  return <main className="space-y-5 px-2 pb-24 text-[var(--fg)]">
    <PageHeader title="Kontrak & Dokumen" subtitle="Pantau status kontrak dan arsip dokumen setiap karyawan dalam satu daftar." icon={<BriefcaseBusiness size={22} />} className="mt-5" />

    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <SummaryCard icon={FileCheck2} label="Kontrak Aktif" value={data.summary.active} tone="success" />
      <SummaryCard icon={CalendarClock} label="Segera Berakhir" value={data.summary.expiring} tone="warning" />
      <SummaryCard icon={AlertCircle} label="Sudah Berakhir" value={data.summary.expired} tone="info" />
      <SummaryCard icon={Users} label="Tanpa kontrak aktif" value={noActiveContractCount} />
    </div>

    {data.error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 p-3 text-xs text-[var(--danger)]"><AlertCircle size={15} className="mt-0.5 shrink-0" /><span>{data.error}</span><button type="button" className="ml-auto font-bold underline" onClick={() => void data.reload()}>Muat ulang</button></div>}

    <section className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div><h2 className="text-sm font-bold">Daftar Karyawan & Kontrak</h2><p className="mt-1 text-[10px] text-[var(--text-soft)]">Ketuk baris untuk membuka detail dan riwayat. Gunakan menu aksi untuk membuat atau memperbarui kontrak.</p></div>
        <div className="w-full sm:max-w-[300px]"><TextInput aria-label="Cari karyawan atau kontrak" value={search} onChange={setSearch} iconLeft={<Search size={15} />} placeholder="Cari nama, jabatan, atau kontrak" /></div>
      </div>
      <DataTable
        columns={columns}
        data={filteredRows}
        getRowKey={(row) => row.id}
        onRowClick={setSelectedRow}
        loading={data.loading}
        emptyText={rows.length ? 'Tidak ada karyawan atau kontrak yang cocok dengan pencarian.' : 'Belum ada karyawan Manpower yang disetujui.'}
        minWidth={1180}
        headerVariant="theme"
        className="w-full"
      />
    </section>

    <ContractEmployeeDetailDrawer
      open={Boolean(selectedRow)}
      row={selectedRow}
      onClose={() => setSelectedRow(null)}
      onCreateContract={openCreate}
      onEditContract={openEdit}
      onPreviewContract={(contract) => void openContractPreview(contract)}
    />

    <ContractFormDrawer
      open={formOpen}
      contract={editing}
      initialEmployeeId={initialEmployeeId}
      employees={data.employees}
      saving={saving}
      onClose={() => { if (!saving) { setFormOpen(false); setEditing(null); setInitialEmployeeId(''); } }}
      onSave={save}
    />

    <BaseModal open={Boolean(feedback)} onClose={() => setFeedback(null)} title={feedback?.title} size="sm" footer={<div className="flex justify-end"><ActionButton variant="primary" onClick={() => setFeedback(null)}>Mengerti</ActionButton></div>}>
      <p className="text-sm text-[var(--text-soft)]">{feedback?.message}</p>
    </BaseModal>
  </main>;
}
