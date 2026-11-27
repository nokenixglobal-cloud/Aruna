//=====================================================================
//apps\web\app\admin\keuangan\pajak-ppn\utils\onboarding-invoice-pdf.ts
//=====================================================================
import type { OnboardingInvoiceSnapshot } from "../types/tax-ledger.types";

const money = (value: unknown) => {
  const number = Number(value ?? 0);
  return `Rp ${Math.round(Number.isFinite(number) ? number : 0).toLocaleString("id-ID")}`;
};
const text = (value: unknown, fallback = "—") => String(value ?? "").trim() || fallback;
const dateLabel = (value?: string | null) => value ? new Date(value).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" }) : "—";

export async function openOnboardingInvoice(snapshot: OnboardingInvoiceSnapshot, previewWindow: Window) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  const pageWidth = 210;
  const left = 16;
  const right = 194;
  const ink: [number, number, number] = [20, 31, 55];
  const muted: [number, number, number] = [102, 114, 134];
  const accent: [number, number, number] = [67, 82, 194];
  const soft: [number, number, number] = [244, 246, 251];
  const isTenant = String(snapshot.source_type || "").toUpperCase() === "TENANT_ONBOARDING";
  const isPaid = String(snapshot.payment_status || (snapshot.paid_at ? "paid" : "")).toLowerCase() === "paid";
  let y = 14;

  const write = (value: unknown, x: number, top: number, size = 9, color = ink, bold = false, align?: "left" | "right") => {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size); pdf.setTextColor(...color);
    pdf.text(text(value), x, top, align ? { align } : undefined);
  };
  const line = (x1: number, y1: number, x2: number, y2: number, color: [number, number, number] = [225, 229, 237]) => {
    pdf.setDrawColor(...color); pdf.setLineWidth(0.25); pdf.line(x1, y1, x2, y2);
  };
  const addContinuation = () => {
    pdf.addPage("a4", "portrait"); y = 18;
    pdf.setFillColor(...accent); pdf.rect(0, 0, pageWidth, 5, "F");
    write("INVOICE PEMBAYARAN · LANJUTAN", left, y, 8, muted, true);
    write(snapshot.invoice_no, right, y, 8, ink, true, "right");
    y += 10;
  };
  const ensureSpace = (height: number) => { if (y + height > 263) addContinuation(); };

  pdf.setFillColor(...accent); pdf.rect(0, 0, pageWidth, 7, "F");
  write("ARUNA", left, y + 3, 15, accent, true);
  write("INVOICE", right, y + 1, 21, ink, true, "right");
  write(isTenant ? "LANGGANAN DASHBOARD STANDAR" : "LANGGANAN DASHBOARD PREMIUM", right, y + 7, 8, muted, true, "right");
  y += 14;

  const issuer = snapshot.issuer_data ?? {};
  const company = snapshot.company_data ?? {};
  const tenant = snapshot.tenant_data ?? {};
  const pricing = snapshot.pricing_data ?? {};
  const issuerAddress = [issuer.address, issuer.kabupaten_name, issuer.provinsi_name].filter(Boolean).join(", ");
  write(text(issuer.name, "Aruna"), left, y, 10, ink, true); y += 5;
  if (issuerAddress) { pdf.setFontSize(8); pdf.setTextColor(...muted); const lines = pdf.splitTextToSize(issuerAddress, 83); pdf.text(lines, left, y); y += lines.length * 4; }
  const issuerContact = [issuer.email, issuer.phone, issuer.website].filter(Boolean).join(" · ");
  if (issuerContact) { pdf.setFontSize(7.5); pdf.setTextColor(...muted); const lines = pdf.splitTextToSize(issuerContact, 83); pdf.text(lines, left, y); y += lines.length * 3.7; }

  const metaX = 119;
  pdf.setFillColor(...soft); pdf.roundedRect(metaX, 28, 75, 31, 3, 3, "F");
  write("NOMOR INVOICE", metaX + 5, 35, 7, muted, true);
  write(snapshot.invoice_no, metaX + 5, 41, 10, ink, true);
  write(isPaid ? "Tanggal pembayaran" : "Batas pembayaran", metaX + 5, 48, 7, muted);
  write(dateLabel(isPaid ? snapshot.paid_at : snapshot.payment_deadline_at), right - 5, 48, 8, ink, true, "right");
  pdf.setFillColor(...(isPaid ? [225, 245, 237] as [number, number, number] : [255, 243, 220] as [number, number, number])); pdf.roundedRect(metaX + 5, 51, 33, 5, 2, 2, "F");
  write(isPaid ? "LUNAS" : "BELUM DIBAYAR", metaX + 34, 54.6, 6.2, isPaid ? [23, 125, 82] : [151, 93, 0], true, "right");

  y = Math.max(y + 5, 66);
  line(left, y, right, y, [211, 217, 229]); y += 8;
  write(isTenant ? "DITAGIHKAN KEPADA TOKO" : "DITAGIHKAN KEPADA PERUSAHAAN", left, y, 7, muted, true); y += 6;
  write(text(snapshot.payer_name || tenant.store_name || company.nama_perusahaan || company.company_name, "Pengguna Aruna"), left, y, 10, ink, true); y += 5;
  write(text(snapshot.payer_email), left, y, 8, muted); y += 4;
  const buyerAddress = isTenant
    ? [tenant.address, tenant.kabupaten_name, tenant.provinsi_name].filter(Boolean).join(", ")
    : [company.company_address || company.alamat_perusahaan || company.alamat, company.kabupaten_name, company.provinsi_name].filter(Boolean).join(", ");
  const printableBuyerAddress = text(buyerAddress, isTenant ? "Alamat toko belum dicatat" : "Alamat perusahaan belum dicatat");
  pdf.setFontSize(8); pdf.setTextColor(...muted); const addressLines = pdf.splitTextToSize(printableBuyerAddress, 105); pdf.text(addressLines, left, y); y += addressLines.length * 4 + 5;

  const billingCycle = String(pricing.billing_period ?? "").toLowerCase();
  const periodLabel = billingCycle.includes("year") || billingCycle.includes("tahun") ? "Tahunan" : billingCycle ? "Bulanan" : "—";
  pdf.setFillColor(...soft); pdf.roundedRect(left, y, right - left, 12, 2.5, 2.5, "F");
  write("PAKET BERLANGGANAN", left + 4, y + 5, 6.5, muted, true);
  write(periodLabel, left + 4, y + 9.5, 8.5, ink, true);
  write(isTenant ? "Invoice layanan Dashboard Standar" : "Invoice layanan Dashboard Premium", right - 4, y + 7.5, 8, muted, false, "right");
  y += 19;

  const drawTableHeader = () => {
    pdf.setFillColor(...ink); pdf.roundedRect(left, y, right - left, 9, 2, 2, "F");
    write("RINCIAN TAGIHAN", left + 4, y + 6, 7, [255, 255, 255], true);
    write("JUMLAH", right - 4, y + 6, 7, [255, 255, 255], true, "right");
    y += 13;
  };
  drawTableHeader();

  const addItem = (label: string, detail: string, amount: number, emphasis = false) => {
    ensureSpace(13);
    write(label, left + 2, y, 8.5, ink, emphasis);
    if (detail) write(detail, left + 2, y + 4.5, 7, muted);
    write(money(amount), right - 2, y, 8.5, ink, emphasis, "right");
    y += detail ? 11 : 8;
    line(left, y, right, y); y += 3;
  };

  const companyType = pricing.company_type && typeof pricing.company_type === "object" ? pricing.company_type : {};
  const companyTypeName = typeof pricing.company_type === "string" ? pricing.company_type : companyType.name || companyType.nama;
  if (companyTypeName) addItem(String(companyTypeName), "Company Type", Number(pricing.company_type_subtotal ?? companyType.price ?? 0));

  const details = Array.isArray(pricing.detail) ? pricing.detail : Array.isArray(pricing.details) ? pricing.details : [];
  for (const [index, raw] of details.entries()) {
    const row = raw as Record<string, unknown>;
    const businessId = String(row.id ?? row.bidang_usaha_id ?? index);
    const businessName = String(row.nama ?? row.name ?? row.business_name ?? `Bidang Usaha ${index + 1}`);
    const units = Array.isArray(snapshot.unit_usaha_data?.[businessId]) ? snapshot.unit_usaha_data[businessId] : [];
    const unitCount = Math.max(1, Number(row.unitCount ?? row.unit_count ?? units.length) || 1);
    const unitPrice = Number(row.price_per_unit ?? row.pricePerUnit ?? (Number(row.subtotal ?? 0) / unitCount));
    if (units.length) {
      units.forEach((unit: Record<string, unknown>, unitIndex: number) => addItem(String(unit.nama_unit ?? unit.unit_name ?? unit.nama ?? `Unit Usaha ${unitIndex + 1}`), `Bidang usaha · ${businessName}`, unitPrice));
    } else if (isTenant) {
      addItem(`Langganan · ${businessName}`, `Dashboard Standar · ${periodLabel}`, Number(row.subtotal ?? unitPrice));
    } else {
      addItem(`${businessName} · ${unitCount} unit`, "Bidang Usaha", Number(row.subtotal ?? unitPrice * unitCount));
    }
    const discount = Number(row.discount_rp ?? row.discount_amount ?? 0);
    if (discount > 0) addItem(`Potongan · ${businessName}`, "Diskon paket", -discount);
  }

  const addons = Array.isArray(pricing.addons) ? pricing.addons : [];
  for (const addon of addons) addItem(String(addon.module_name ?? addon.name ?? addon.module_code ?? "Add-on"), "Add-on Menu", Number(addon.price ?? addon.amount ?? 0));

  const subtotal = Number(snapshot.subtotal ?? pricing.subtotal ?? 0);
  ensureSpace(32);
  y += 1;
  write("Subtotal", right - 53, y, 8, muted); write(money(subtotal), right - 2, y, 8, ink, false, "right"); y += 6;
  const taxes = Array.isArray(pricing.taxes) ? pricing.taxes : [];
  if (taxes.length) {
    for (const tax of taxes) {
      write(`${tax.name ?? tax.code ?? "PPN"} (${Number(tax.rate ?? 0).toLocaleString("id-ID")}%)`, right - 53, y, 8, muted);
      write(money(tax.amount), right - 2, y, 8, ink, false, "right"); y += 6;
    }
  } else {
    write("PPN", right - 53, y, 8, muted); write(money(snapshot.tax_amount), right - 2, y, 8, ink, false, "right"); y += 6;
  }
  line(right - 60, y, right, y, accent); y += 7;
  pdf.setFillColor(...accent); pdf.roundedRect(right - 89, y - 3, 89, 15, 2.5, 2.5, "F");
  write("TOTAL DIBAYAR", right - 84, y + 3, 7, [255, 255, 255], true);
  write(money(snapshot.total), right - 4, y + 3, 11, [255, 255, 255], true, "right");
  y += 22;

  ensureSpace(28);
  pdf.setFillColor(...soft); pdf.roundedRect(left, y, right - left, 19, 2.5, 2.5, "F");
  write("INFORMASI PEMBAYARAN", left + 4, y + 5, 6.5, muted, true);
  write(`Status pembayaran: ${isPaid ? "Lunas" : "Menunggu pembayaran"}`, left + 4, y + 11, 8, isPaid ? [23, 125, 82] : [151, 93, 0], true);
  write(`Nomor invoice: ${snapshot.invoice_no}`, right - 4, y + 11, 8, ink, false, "right");
  y += 27;
  line(left, y, right, y, [211, 217, 229]); y += 6;
  write("Terima kasih telah menggunakan layanan Aruna.", left, y, 8, muted);
  write("Invoice elektronik ini diterbitkan otomatis dan sah tanpa tanda tangan.", left, y + 5, 7, muted);
  write("Dokumen pembayaran layanan · bukan Faktur Pajak", right, y + 5, 7, muted, false, "right");

  const pdfUrl = URL.createObjectURL(pdf.output("blob"));
  previewWindow.location.replace(pdfUrl);
}
