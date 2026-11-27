//===========================================================================================
//
//===========================================================================================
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

export type CompanyDocumentUpload = {
  file_url: string;
  original_filename: string;
  mime_type: string;
  file_size: number;
};

export type CompanyDocumentForm = {
  category: CompanyDocumentCategory;
  title: string;
  description: string;
};

export type CompanyDocumentArea = {
  id: CompanyDocumentCategory;
  title: string;
  description: string;
  icon: string;
  androidIcon: string;
};

export const COMPANY_DOCUMENT_AREAS: CompanyDocumentArea[] = [
  { id: 'administratif', title: 'Administratif', description: 'Surat internal, notulen, laporan, dan arsip administrasi.', icon: 'list.clipboard', androidIcon: 'assignment' },
  { id: 'operasional', title: 'Operasional', description: 'SOP, kebijakan, panduan kerja, dan checklist.', icon: 'gearshape.2', androidIcon: 'settings' },
  { id: 'template', title: 'Template', description: 'Format dokumen perusahaan yang dapat digunakan ulang.', icon: 'doc.on.doc', androidIcon: 'content_copy' },
];

export const EMPTY_COMPANY_DOCUMENT_FORM: CompanyDocumentForm = { category: 'administratif', title: '', description: '' };
