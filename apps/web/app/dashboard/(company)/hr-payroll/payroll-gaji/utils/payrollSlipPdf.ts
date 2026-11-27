import { jsPDF } from 'jspdf';
import type { PayrollRunItem } from '../types/payroll';
import { formatHours, formatPayrollPeriod, formatRupiah } from './payroll';

type PayrollSlipPdfInput = {
  item: PayrollRunItem;
  period: string;
  companyName: string;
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

function currency(value: number) {
  return formatRupiah(value).replace(/\u00a0/g, ' ');
}

async function loadLogoAsPng(url?: string | null) {
  if (!url) return null;
  try {
    const response = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (!response.ok) return null;
    const objectUrl = URL.createObjectURL(await response.blob());
    try {
      const image = new Image();
      image.crossOrigin = 'anonymous';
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

export async function createPayrollSlipPdf({
  item,
  period,
  companyName,
  companyTagline,
  companyLogoUrl,
}: PayrollSlipPdfInput) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [210, 148.5], compress: true });
  doc.setProperties({
    title: `Slip Gaji ${item.employee_name} - ${formatPayrollPeriod(period)}`,
    subject: 'Slip gaji karyawan',
    creator: 'Aruna',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 10;
  const contentWidth = pageWidth - margin * 2;
  const logo = await loadLogoAsPng(companyLogoUrl);
  const logoSize = 13;

  // Company letterhead
  if (logo) {
    doc.addImage(logo, 'PNG', margin + 2, 10, logoSize, logoSize, undefined, 'FAST');
  }

  doc.setTextColor(...COLORS.navy);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(doc.splitTextToSize(companyName || 'Company', 105)[0], margin + (logo ? 19 : 0), 15);
  doc.setTextColor(...COLORS.muted);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(doc.splitTextToSize(companyTagline || 'Dokumen penggajian karyawan', 105)[0], margin + (logo ? 19 : 0), 20);

  doc.setTextColor(...COLORS.blue);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('SLIP GAJI', pageWidth - margin, 14, { align: 'right' });
  doc.setTextColor(...COLORS.muted);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Periode ${formatPayrollPeriod(period)}`, pageWidth - margin, 20, { align: 'right' });
  doc.setDrawColor(...COLORS.navy);
  doc.setLineWidth(0.6);
  doc.line(margin, 29, pageWidth - margin, 29);

  // Employee and placement details
  doc.setFillColor(...COLORS.pale);
  doc.setDrawColor(...COLORS.line);
  doc.roundedRect(margin, 34, contentWidth, 25, 2, 2, 'FD');
  const halfWidth = contentWidth / 2;
  const fields = [
    { label: 'NAMA KARYAWAN', value: item.employee_name, x: margin + 4, y: 41 },
    { label: 'JABATAN', value: item.jabatan_name, x: margin + halfWidth, y: 41 },
    { label: 'PENEMPATAN', value: item.placement_name || 'Kantor Pusat', x: margin + 4, y: 52 },
    { label: 'STATUS PAJAK', value: item.taxable ? 'Objek pajak' : 'Non-objek pajak', x: margin + halfWidth, y: 52 },
  ];
  for (const field of fields) {
    doc.setTextColor(...COLORS.muted);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.text(field.label, field.x, field.y - 2.5);
    doc.setTextColor(...COLORS.ink);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(doc.splitTextToSize(field.value || '—', halfWidth - 10)[0], field.x, field.y + 1);
  }

  // Earnings table
  const headerY = 65;
  const amountX = pageWidth - margin - 4;
  doc.setFillColor(...COLORS.navy);
  doc.roundedRect(margin, headerY, contentWidth, 8, 1.5, 1.5, 'F');
  doc.setTextColor(...COLORS.white);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('RINCIAN PENGHASILAN', margin + 4, headerY + 5.2);
  doc.text('JUMLAH', amountX, headerY + 5.2, { align: 'right' });

  const rows = [
    { label: 'Gaji pokok', detail: '', amount: item.base_salary },
    ...item.fixed_components.map((component) => ({ label: component.name, detail: '', amount: component.amount })),
    {
      label: 'Tunjangan kehadiran',
      detail: `${item.attendance_days} hari × ${currency(item.attendance_daily_rate)}`,
      amount: item.attendance_amount,
    },
    {
      label: 'Tunjangan lembur',
      detail: `${formatHours(item.approved_overtime_minutes)} × ${currency(item.overtime_hourly_rate)}`,
      amount: item.overtime_amount,
    },
  ];
  const rowHeight = Math.max(4.1, Math.min(7.2, 49 / rows.length));
  let rowY = headerY + 8;
  rows.forEach((row, index) => {
    if (index % 2 === 0) {
      doc.setFillColor(...COLORS.pale);
      doc.rect(margin, rowY, contentWidth, rowHeight, 'F');
    }
    doc.setTextColor(...COLORS.ink);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(rowHeight < 5.2 ? 7 : 8);
    const label = row.detail ? `${row.label} · ${row.detail}` : row.label;
    doc.text(doc.splitTextToSize(label, contentWidth - 52)[0], margin + 4, rowY + rowHeight * 0.68);
    doc.setFont('helvetica', 'bold');
    doc.text(currency(row.amount), amountX, rowY + rowHeight * 0.68, { align: 'right' });
    doc.setDrawColor(...COLORS.line);
    doc.setLineWidth(0.15);
    doc.line(margin, rowY + rowHeight, pageWidth - margin, rowY + rowHeight);
    rowY += rowHeight;
  });

  rowY += 1.5;
  doc.setFillColor(235, 241, 250);
  doc.roundedRect(margin, rowY, contentWidth, 10, 1.5, 1.5, 'F');
  doc.setTextColor(...COLORS.navy);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('TOTAL GAJI BRUTO', margin + 4, rowY + 6.5);
  doc.setFontSize(11);
  doc.text(currency(item.gross_amount), amountX, rowY + 6.5, { align: 'right' });

  const footY = Math.min(139, rowY + 15);
  doc.setTextColor(...COLORS.muted);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.text('Slip ini menampilkan gaji bruto. PPh 21 dan gaji bersih belum dihitung dalam draft payroll ini.', margin, footY);
  doc.setDrawColor(...COLORS.line);
  doc.line(pageWidth - margin - 45, footY - 5, pageWidth - margin, footY - 5);
  doc.setFontSize(6.5);
  doc.text('Penerima', pageWidth - margin - 22.5, footY - 1.5, { align: 'center' });

  return doc.output('blob');
}
