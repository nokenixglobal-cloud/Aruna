//=============================================================================
//apps\web\app\dashboard\(company)\hr-payroll\kontrak-dokumen\types\contract.ts
//=============================================================================
export type ContractType = 'pkwt' | 'pkwtt' | 'freelance' | 'internship' | 'daily' | 'other';
export type ContractStatus = 'draft' | 'active' | 'terminated';
export type ContractDisplayStatus = ContractStatus | 'scheduled' | 'expired';
export type ContractDocumentType = 'contract' | 'addendum' | 'renewal' | 'termination' | 'other';

export type ContractDocument = {
  id: string;
  document_type: ContractDocumentType;
  file_name: string;
  file_size: number | null;
  created_at: string;
};

export type ContractEmployee = {
  id: string;
  employee_name: string;
  email?: string | null;
  jabatan_id?: string | null;
  jabatan_name?: string | null;
  unit_usaha_id?: string | null;
  placement_name?: string | null;
  employment_status: 'active' | 'inactive';
  supporting_documents?: SupportingDocument[];
};

export type SupportingDocument = {
  id: string;
  filename: string;
  mime?: string | null;
  size?: number | null;
  created_at?: string | null;
};

export type EmployeeContract = {
  id: string;
  manpower_id: string | null;
  employee_name: string;
  jabatan_name: string | null;
  placement_name: string | null;
  manpower_snapshot: {
    nik?: string | null;
    npwp?: string | null;
    email?: string | null;
    no_hp?: string | null;
    tempat_lahir?: string | null;
    tanggal_lahir?: string | null;
    alamat?: string | null;
    pendidikan?: string | null;
  };
  jabatan_tugas_snapshot: string[];
  jabatan_tanggung_jawab_snapshot: string[];
  contract_number: string | null;
  title: string;
  contract_type: ContractType;
  document_type: ContractDocumentType;
  status: ContractStatus;
  display_status: ContractDisplayStatus;
  start_date: string;
  end_date: string | null;
  signed_at: string | null;
  termination_date: string | null;
  termination_note: string | null;
  file_name: string | null;
  file_mime: string | null;
  file_size: number | null;
  has_document: boolean;
  documents: ContractDocument[];
  expiring_soon: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type ContractEmployeeRow = {
  id: string;
  manpower_id: string | null;
  employee: ContractEmployee | null;
  employee_name: string;
  jabatan_name: string | null;
  placement_name: string | null;
  employment_status: 'active' | 'inactive' | 'archived';
  contracts: EmployeeContract[];
  latest_contract: EmployeeContract | null;
};

export type ContractFormValues = {
  manpower_id: string;
  contract_number: string;
  contract_number_mode: 'auto' | 'custom';
  title: string;
  contract_type: ContractType;
  status: ContractStatus;
  start_date: string;
  end_date: string;
  termination_date: string;
  termination_note: string;
  notes: string;
  document: File | null;
  document_type: ContractDocumentType;
};

export type ContractSummary = {
  total: number;
  active: number;
  expiring: number;
  expired: number;
  drafts: number;
};

export type ContractsResponse = { data: EmployeeContract[]; summary: ContractSummary };
