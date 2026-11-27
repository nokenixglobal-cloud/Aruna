//=======================================================================================
//apps\web\app\dashboard\(company)\company-profile\dokumen\types\companyDocument.types.ts
//=======================================================================================
export type CompanyDocumentCategory = 'administratif' | 'operasional' | 'template';

export type CompanyDocument = {
  id: string;
  company_id: string;
  category: CompanyDocumentCategory;
  title: string;
  description?: string | null;
  file_url: string;
  original_filename: string;
  mime_type: string;
  file_size: number | string;
  created_at: string;
  updated_at: string;
};

export type CompanyDocumentForm = {
  category: CompanyDocumentCategory;
  title: string;
  description: string;
};

export type CompanyDocumentUpload = Pick<CompanyDocument, 'file_url' | 'original_filename' | 'mime_type' | 'file_size'>;

export type CompanyDocumentArea = {
  id: CompanyDocumentCategory;
  title: string;
  description: string;
  icon: 'administrative' | 'operational' | 'template';
};

export const COMPANY_DOCUMENT_AREAS: CompanyDocumentArea[] = [
  { id: 'administratif', title: 'Administratif', description: 'Surat internal, notulen, laporan, dan arsip administrasi.', icon: 'administrative' },
  { id: 'operasional', title: 'Operasional', description: 'SOP, kebijakan, panduan kerja, dan checklist.', icon: 'operational' },
  { id: 'template', title: 'Template', description: 'Format dokumen perusahaan yang dapat digunakan ulang.', icon: 'template' },
];

export const EMPTY_COMPANY_DOCUMENT_FORM: CompanyDocumentForm = { category: 'administratif', title: '', description: '' };
