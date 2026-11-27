import { jsPDF } from 'jspdf';
import type { EmployeeContract } from '../types/contract';
import { CONTRACT_DOCUMENT_LABELS, CONTRACT_TYPE_LABELS, formatContractDate } from './contract';

type ContractPdfInput = {
  contract: EmployeeContract;
  companyName: string;
  companyAddress?: string | null;
  companyTagline?: string | null;
  companyLogoUrl?: string | null;
};

const COLORS = {
  navy: [30, 50, 88] as const,
  blue: [55, 103, 171] as const,
  ink: [35, 45, 62] as const,
  muted: [105, 117, 137] as const,
  line: [220, 226, 235] as const,
  pale: [245, 248, 252] as const,
  white: [255, 255, 255] as const,
};

async function loadLogo(url?: string | null) {
  if (!url) return null;
  try {
    const response = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (!response.ok) return null;
    const objectUrl = URL.createObjectURL(await response.blob());
    try {
      const image = new Image();
      image.src = objectUrl;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth || 1;
      canvas.height = image.naturalHeight || 1;
      canvas.getContext('2d')?.drawImage(image, 0, 0);
      return canvas.toDataURL('image/png');
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return null;
  }
}

export async function createContractPdf({ contract, companyName, companyAddress, companyTagline, companyLogoUrl }: ContractPdfInput) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  const logo = await loadLogo(companyLogoUrl);
  const documentType = contract.document_type;
  const documentPurpose = documentType ? CONTRACT_DOCUMENT_LABELS[documentType] : 'Dokumen Kontrak';
  const documentTitle = documentType === 'renewal'
    ? 'PERPANJANGAN PERJANJIAN KERJA'
    : contract.contract_type === 'pkwt'
      ? 'PERJANJIAN KERJA WAKTU TERTENTU'
      : contract.contract_type === 'pkwtt'
        ? 'PERJANJIAN KERJA WAKTU TIDAK TERTENTU'
        : 'PERJANJIAN KERJA';
  const contractTypeSubtitle = contract.contract_type === 'pkwt'
    ? 'PKWT'
    : contract.contract_type === 'pkwtt'
      ? 'PKWTT'
      : CONTRACT_TYPE_LABELS[contract.contract_type];
  const bodyFontSize = 10;
  const bodyLineHeight = bodyFontSize * 1.35 * 0.3528;
  let y = 0;

  doc.setProperties({
    title: `${documentTitle} - ${contract.employee_name}`,
    subject: 'Dokumen kontrak karyawan',
    creator: 'Aruna',
  });

  const drawHeader = () => {
    if (logo) doc.addImage(logo, 'PNG', margin, 12, 15, 15, undefined, 'FAST');
    const companyX = margin + (logo ? 20 : 0);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(...COLORS.navy);
    doc.text(doc.splitTextToSize(companyName || 'Company', 105)[0], companyX, 18);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.muted);
    if (companyTagline) doc.text(doc.splitTextToSize(companyTagline, 105)[0], companyX, 23);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.blue);
    doc.text('DOKUMEN KETENAGAKERJAAN', pageWidth - margin, 16, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.muted);
    doc.text(contract.contract_number || 'Nomor belum tersedia', pageWidth - margin, 21, { align: 'right' });
    doc.setDrawColor(...COLORS.navy);
    doc.setLineWidth(0.65);
    doc.line(margin, 32, pageWidth - margin, 32);
  };

  const ensureRoom = (height: number) => {
    if (y + height <= pageHeight - 28) return;
    doc.addPage();
    drawHeader();
    y = 43;
  };

  const sectionTitle = (title: string) => {
    ensureRoom(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(...COLORS.navy);
    doc.text(title.toLocaleUpperCase('id-ID'), margin, y + 4);
    y += 7;
    doc.setDrawColor(...COLORS.line);
    doc.setLineWidth(0.25);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;
  };

  const paragraph = (text: string, indent = 0) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(bodyFontSize);
    doc.setLineHeightFactor(1.35);
    const width = contentWidth - indent;
    const lines = doc.splitTextToSize(text, width);
    const paragraphHeight = lines.length * bodyLineHeight + 2;
    ensureRoom(paragraphHeight);
    doc.setTextColor(...COLORS.ink);
    doc.text(lines, margin + indent, y, { align: 'justify', maxWidth: width });
    y += paragraphHeight;
  };

  const bulletList = (items: string[], emptyText: string) => {
    if (!items.length) {
      paragraph(emptyText, 3);
      return;
    }
    items.forEach((item, index) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setLineHeightFactor(1.3);
      const lines = doc.splitTextToSize(item, contentWidth - 14);
      const itemLineHeight = 10 * 1.3 * 0.3528;
      const itemHeight = Math.max(5.2, lines.length * itemLineHeight);
      ensureRoom(itemHeight + 0.25);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...COLORS.blue);
      doc.text(`${index + 1}.`, margin + 2, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setLineHeightFactor(1.3);
      doc.setTextColor(...COLORS.ink);
      doc.text(lines, margin + 10, y, { align: 'justify', maxWidth: contentWidth - 14 });
      y += itemHeight + 0.25;
    });
  };

  const field = (label: string, value: string, x: number, fieldY: number, width: number) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.muted);
    doc.text(label.toLocaleUpperCase('id-ID'), x, fieldY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(...COLORS.ink);
    const lines = doc.splitTextToSize(value || '—', width);
    doc.text(lines, x, fieldY + 5);
    return Math.max(1, lines.length);
  };

  drawHeader();
  y = 44;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...COLORS.navy);
  const titleLines = doc.splitTextToSize(documentTitle, contentWidth);
  doc.text(titleLines, pageWidth / 2, y, { align: 'center' });
  y += titleLines.length * 7;
  y += 2;

  doc.setFillColor(...COLORS.pale);
  doc.setDrawColor(...COLORS.line);
  doc.roundedRect(margin, y, contentWidth, 16, 2, 2, 'FD');
  field('Nomor kontrak', contract.contract_number || '—', margin + 5, y + 6, contentWidth / 2 - 8);
  field('Jenis dokumen', documentPurpose, margin + contentWidth / 2, y + 6, contentWidth / 2 - 8);
  y += 24;

  paragraph(`Pada tanggal ${formatContractDate(contract.signed_at || contract.start_date)}, para pihak menyepakati hubungan kerja yang dituangkan dalam ${documentTitle.toLocaleLowerCase('id-ID')}. Dokumen ini memuat identitas para pihak, masa kerja, jabatan, serta tugas dan tanggung jawab yang menjadi bagian dari kesepakatan kerja.`);

  sectionTitle('Pihak perusahaan');
  paragraph(`${companyName || 'Company'}${companyAddress ? `, berkedudukan di ${companyAddress}` : ''}, selanjutnya disebut Pihak Perusahaan. Penempatan kerja karyawan mengikuti unit atau lokasi yang tercantum pada bagian jabatan dan penempatan.`);

  sectionTitle('Identitas karyawan');
  const identity = contract.manpower_snapshot ?? {};
  const identityRows = [
    ['Nama lengkap', contract.employee_name, 'NIK', identity.nik],
    ['Tempat, tanggal lahir', [identity.tempat_lahir, identity.tanggal_lahir ? formatContractDate(identity.tanggal_lahir) : ''].filter(Boolean).join(', '), 'NPWP', identity.npwp],
    ['Alamat', identity.alamat, 'Nomor telepon', identity.no_hp],
    ['Email', identity.email, 'Pendidikan', identity.pendidikan],
  ];
  for (const [leftLabel, leftValue, rightLabel, rightValue] of identityRows) {
    const leftText = String(leftValue || '—');
    const rightText = String(rightValue || '—');
    const width = contentWidth / 2 - 8;
    const lineCount = Math.max(
      doc.splitTextToSize(leftText, width).length,
      doc.splitTextToSize(rightText, width).length,
      1,
    );
    const rowHeight = Math.max(14, lineCount * 4.7 + 7);
    ensureRoom(rowHeight);
    field(leftLabel, leftText, margin, y, width);
    field(rightLabel, rightText, margin + contentWidth / 2, y, width);
    y += rowHeight;
  }

  sectionTitle('Jabatan, penempatan, dan masa kontrak');
  const roleRows = [
    ['Nama jabatan', contract.jabatan_name || '—', 'Penempatan', contract.placement_name || 'Kantor Pusat'],
    ['Jenis kontrak', contractTypeSubtitle, 'Jenis dokumen', documentPurpose],
    ['Tanggal mulai', formatContractDate(contract.start_date), 'Tanggal berakhir', formatContractDate(contract.end_date)],
    ['Tanggal tanda tangan', formatContractDate(contract.signed_at || contract.start_date), 'Nomor kontrak', contract.contract_number || '—'],
  ];
  for (const [leftLabel, leftValue, rightLabel, rightValue] of roleRows) {
    ensureRoom(14);
    field(leftLabel, leftValue, margin, y, contentWidth / 2 - 8);
    field(rightLabel, rightValue, margin + contentWidth / 2, y, contentWidth / 2 - 8);
    y += 14;
  }

  sectionTitle('Tugas jabatan');
  bulletList(contract.jabatan_tugas_snapshot ?? [], 'Tugas jabatan belum dicatat pada data jabatan.');

  sectionTitle('Tanggung jawab jabatan');
  bulletList(contract.jabatan_tanggung_jawab_snapshot ?? [], 'Tanggung jawab jabatan belum dicatat pada data jabatan.');

  sectionTitle('Ketentuan pelaksanaan kerja');
  paragraph(`Karyawan melaksanakan tugas dan tanggung jawab sesuai jabatan ${contract.jabatan_name || 'yang ditetapkan'}, penempatan kerja, arahan atasan, serta kebijakan internal perusahaan yang berlaku.`);
  paragraph('Perubahan tugas, tanggung jawab, atau penempatan yang bersifat material dilakukan melalui pemberitahuan dan persetujuan para pihak sesuai ketentuan perusahaan dan peraturan yang berlaku.');
  paragraph('Hal-hal yang belum diatur secara terperinci dalam dokumen ini mengikuti peraturan perusahaan, kebijakan internal yang telah disampaikan kepada karyawan, dan ketentuan perundang-undangan yang berlaku.');
  if (contract.notes?.trim()) {
    sectionTitle('Catatan khusus');
    paragraph(contract.notes.trim());
  }

  sectionTitle('Persetujuan para pihak');
  paragraph('Dengan menandatangani dokumen ini, para pihak menyatakan telah membaca, memahami, dan menyetujui informasi kontrak serta ruang lingkup pekerjaan yang tercantum di dalamnya. Dokumen ini dibuat untuk ditinjau dan ditandatangani oleh para pihak.');
  ensureRoom(46);
  const signatureY = y + 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.ink);
  doc.text('Pihak Perusahaan', margin + contentWidth / 4, signatureY, { align: 'center' });
  doc.text('Karyawan', margin + (contentWidth * 3) / 4, signatureY, { align: 'center' });
  doc.setDrawColor(...COLORS.muted);
  doc.line(margin + 8, signatureY + 27, margin + contentWidth / 2 - 8, signatureY + 27);
  doc.line(margin + contentWidth / 2 + 8, signatureY + 27, pageWidth - margin - 8, signatureY + 27);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Perwakilan Perusahaan', margin + contentWidth / 4, signatureY + 32, { align: 'center' });
  doc.text(contract.employee_name, margin + (contentWidth * 3) / 4, signatureY + 32, { align: 'center' });

  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    const footerY = pageHeight - 12;
    doc.setDrawColor(...COLORS.line);
    doc.line(margin, footerY - 4, pageWidth - margin, footerY - 4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...COLORS.muted);
    doc.text('Dibuat melalui sistem Aruna · Pastikan dokumen ditinjau sebelum ditandatangani.', margin, footerY);
    doc.text(`${page} / ${totalPages}`, pageWidth - margin, footerY, { align: 'right' });
  }

  return doc.output('blob');
}
