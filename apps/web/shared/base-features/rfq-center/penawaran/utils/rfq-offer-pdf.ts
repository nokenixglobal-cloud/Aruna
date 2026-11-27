import jsPDF from "jspdf";
import type { RFQOfferDraft, RFQOfferPaymentAccount, RFQOfferRFQ } from "../types/rfq-offer.types";
import type { ProductItem } from "@/shared/unit-features/products/products-master/types/product.types";
import { calculateRFQOfferTax, calculateRFQOfferTotal, formatRFQOfferDate, formatRFQOfferMoney, spellRFQOfferRupiah } from "./rfq-offer.utils";

export const RFQ_OFFER_PDF_NAME = "Surat-Penawaran.pdf";

type OfferPdfInput = {
  rfq: RFQOfferRFQ;
  draft: RFQOfferDraft;
  products: ProductItem[];
  bidderName: string;
  bidderUnitName?: string;
  bidderAddress?: string;
  bidderLogoDataUrl?: string | null;
  bidderUnitLogoDataUrl?: string | null;
  productImageDataUrls?: Record<string, string | null>;
  systemLogoDataUrl?: string | null;
  systemName?: string | null;
  systemTagline?: string | null;
  paymentAccount: RFQOfferPaymentAccount | null;
  supportingFileNames: string[];
};

export async function loadRFQOfferLogoDataUrl(value?: string | null, fallbackFolder?: string) {
  const raw = String(value ?? "").trim();
  if (!raw || typeof window === "undefined") return null;
  const apiBase = String(process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/api\/?$/, "");
  const path = /^https?:\/\//i.test(raw)
    ? raw
    : raw.startsWith("/uploads/")
      ? `${apiBase}${raw}`
      : fallbackFolder
        ? `${apiBase}/uploads/${fallbackFolder}/${encodeURIComponent(raw)}`
        : `${apiBase}/${raw.replace(/^\//, "")}`;
  try {
    const response = await fetch(path, { credentials: "include", mode: "cors" });
    if (!response.ok) return null;
    const blob = await response.blob();
    if (!blob.type.startsWith("image/")) return null;
    if (blob.type === "image/webp") {
      const image = new Image();
      const objectUrl = URL.createObjectURL(blob);
      try {
        return await new Promise<string | null>((resolve) => {
          image.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            const context = canvas.getContext("2d");
            if (!context) return resolve(null);
            context.drawImage(image, 0, 0);
            resolve(canvas.toDataURL("image/png"));
          };
          image.onerror = () => resolve(null);
          image.src = objectUrl;
        });
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    }
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onerror = () => resolve(null);
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export function createRFQOfferPdf(input: OfferPdfInput) {
  const { rfq, draft, products, bidderName, bidderUnitName, bidderAddress, paymentAccount, supportingFileNames } = input;
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const navy: [number, number, number] = [24, 43, 68];
  const blue: [number, number, number] = [34, 79, 145];
  const muted: [number, number, number] = [100, 116, 139];
  const line: [number, number, number] = [218, 226, 236];
  let y = 16;
  const text = (value: unknown) => String(value ?? "").trim();
  const formatAmount = (value: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(value);
  const wrap = (value: unknown, width: number) => pdf.splitTextToSize(text(value) || "-", width) as string[];
  const ensureSpace = (height: number) => {
    if (y + height <= pageHeight - 20) return;
    pdf.addPage();
    y = 19;
  };
  const section = (title: string) => {
    ensureSpace(13);
    y += 4;
    pdf.setFont("helvetica", "bold").setFontSize(9.5).setTextColor(...blue);
    pdf.text(title.toLocaleUpperCase("id-ID"), margin, y);
    y += 2.5;
    pdf.setDrawColor(...line).setLineWidth(0.35);
    pdf.line(margin, y, pageWidth - margin, y);
    y += 5;
  };
  const field = (label: string, value: unknown) => {
    const labelWidth = 50;
    const lines = wrap(value, contentWidth - labelWidth - 2);
    const rowHeight = Math.max(5, lines.length * 4.1);
    ensureSpace(rowHeight + 2);
    pdf.setFont("helvetica", "bold").setFontSize(8.2).setTextColor(...muted);
    pdf.text(label, margin, y);
    pdf.setFont("helvetica", "normal").setFontSize(8.7).setTextColor(...navy);
    pdf.text(lines, margin + labelWidth, y, { lineHeightFactor: 1.18 });
    y += rowHeight + 2;
  };
  const paragraph = (value: unknown, align: "left" | "justify" = "left") => {
    const lines = wrap(value, contentWidth);
    const height = lines.length * 4.2 + 2;
    ensureSpace(height);
    pdf.setFont("helvetica", "normal").setFontSize(8.7).setTextColor(...navy);
    if (align === "justify") {
      pdf.text(text(value), margin, y, { align, maxWidth: contentWidth, lineHeightFactor: 1.18 });
    } else {
      pdf.text(lines, margin, y, { lineHeightFactor: 1.18 });
    }
    y += height;
  };
  const addLogo = (dataUrl: string | null | undefined, x: number, top: number, size: number) => {
    if (!dataUrl) return false;
    try {
      const format = dataUrl.startsWith("data:image/png") ? "PNG" : "JPEG";
      pdf.addImage(dataUrl, format, x, top, size, size, undefined, "FAST");
      return true;
    } catch {
      return false;
    }
  };

  // Seller letterhead and document identification.
  const hasBidderLogo = Boolean(input.bidderLogoDataUrl || input.bidderUnitLogoDataUrl);
  const parentLogoX = margin;
  const unitLogoX = margin + (input.bidderLogoDataUrl ? 14 : 0);
  addLogo(input.bidderLogoDataUrl, parentLogoX, 14, 12);
  addLogo(input.bidderUnitLogoDataUrl, unitLogoX, 14, 12);
  const sellerX = margin + (hasBidderLogo ? (input.bidderLogoDataUrl && input.bidderUnitLogoDataUrl ? 29 : 15) : 0);
  const sellerWidth = 105 - (sellerX - margin);
  pdf.setFont("helvetica", "bold").setFontSize(13).setTextColor(...navy);
  pdf.text(bidderName || "Penawar RFQ", sellerX, 17, { maxWidth: sellerWidth });
  let sellerY = 22;
  if (bidderUnitName) {
    pdf.setFont("helvetica", "bold").setFontSize(8.2).setTextColor(...blue);
    pdf.text(`Company Unit: ${bidderUnitName}`, sellerX, sellerY, { maxWidth: sellerWidth });
    sellerY += 4.5;
  }
  if (bidderAddress) {
    pdf.setFont("helvetica", "normal").setFontSize(7.5).setTextColor(...muted);
    pdf.text(wrap(bidderAddress, sellerWidth), sellerX, sellerY, { lineHeightFactor: 1.12 });
  }
  const boxX = pageWidth - margin - 66;
  pdf.setFillColor(247, 249, 252).setDrawColor(...line).setLineWidth(0.35);
  pdf.roundedRect(boxX, 13, 66, 18, 1.5, 1.5, "FD");
  pdf.setFont("helvetica", "bold").setFontSize(10.5).setTextColor(...blue);
  pdf.text("SURAT PENAWARAN", boxX + 33, 20, { maxWidth: 60, align: "center" });
  pdf.setFont("helvetica", "normal").setFontSize(7.3).setTextColor(...muted);
  pdf.text(`No. ${text(rfq.internal_reference) || "-"}`, boxX + 33, 27, { maxWidth: 60, align: "center" });
  pdf.setDrawColor(...blue).setLineWidth(1.1);
  pdf.line(margin, 39, pageWidth - margin, 39);
  pdf.setLineWidth(0.2);
  y = 47;

  pdf.setFont("helvetica", "normal").setFontSize(8.7).setTextColor(...navy);
  pdf.text("Kepada Yth.", margin, y);
  y += 5;
  pdf.setFont("helvetica", "bold").setFontSize(9.5);
  pdf.text(rfq.requesting_unit_name || rfq.owner_name || (rfq.owner_type === "TENANT" ? "Tenant" : "Company"), margin, y, { maxWidth: contentWidth });
  y += 4.5;
  if (rfq.owner_name && rfq.requesting_unit_name && rfq.owner_name !== rfq.requesting_unit_name) {
    pdf.setFont("helvetica", "normal").setFontSize(8).setTextColor(...muted);
    pdf.text(rfq.owner_name, margin, y);
    y += 4;
  }
  if (rfq.owner_address) {
    pdf.setFont("helvetica", "normal").setFontSize(8).setTextColor(...muted);
    const ownerLines = wrap(rfq.owner_address, contentWidth);
    pdf.text(ownerLines, margin, y, { lineHeightFactor: 1.15 });
    y += ownerLines.length * 3.8 + 1;
  }
  y += 6;
  paragraph("Dengan hormat,");
  paragraph("Berdasarkan Request for Quotation berikut, bersama ini kami mengajukan penawaran:");
  field("Nomor / Tanggal RFQ", `${text(rfq.internal_reference) || "-"}, ${formatRFQOfferDate(rfq.created_at)}`);
  field("Nama RFQ", rfq.title);

  section("Rincian harga penawaran");
  const items = rfq.items ?? [];
  const total = calculateRFQOfferTotal(items, draft.itemPrices, draft.itemQuantities);
  const taxEnabled = rfq.tax_treatment === "include_tax" || rfq.tax_treatment === "exclude_tax";
  const rate = taxEnabled ? Number(draft.ppnRate.replace(",", ".")) || 0 : 0;
  const { amount, grandTotal } = calculateRFQOfferTax(total, rate, rfq.tax_treatment === "include_tax");
  const baseAmount = rfq.tax_treatment === "include_tax" ? total - amount : total;
  const columns = [8, 61, 17, 14, 14, 31, 33];
  const headers = ["No.", "Nama Produk", "Merek", "Jumlah", "Satuan", "Harga Satuan (Rp)", "Total Harga (Rp)"];
  const drawHeader = () => {
    ensureSpace(13);
    const top = y;
    pdf.setFillColor(239, 244, 250).setDrawColor(...line);
    pdf.rect(margin, top, contentWidth, 12, "F");
    let x = margin;
    headers.forEach((header, index) => {
      pdf.setFont("helvetica", "bold").setFontSize(7.2).setTextColor(...navy);
      pdf.text(header, index >= 3 && index !== 4 ? x + columns[index] - 3 : index === 4 ? x + columns[index] / 2 : x + 1.2, top + 7.2, {
        maxWidth: columns[index] - 2.4,
        align: index === 4 ? "center" : index >= 3 ? "right" : "left",
      });
      x += columns[index];
    });
    let separatorX = margin;
    columns.slice(0, -1).forEach((columnWidth) => {
      separatorX += columnWidth;
      pdf.setDrawColor(224, 231, 239).setLineWidth(0.2).line(separatorX, top, separatorX, top + 12);
    });
    y += 12;
  };
  drawHeader();
  for (const [index, item] of items.entries()) {
    const id = String(item.id);
    const quantity = Number(String(draft.itemQuantities[id] ?? item.quantity ?? "0").replace(/,/g, "")) || 0;
    const unitPrice = Number(String(draft.itemPrices[id] ?? "").replace(/\D/g, "")) || 0;
    const product = products.find((entry) => entry.id === draft.catalogProductIds[id]);
    const cells = [
      String(index + 1), product?.name || item.name, (product as any)?.brand_name || "-",
      quantity.toLocaleString("id-ID"), item.unit_name || "unit",
      formatAmount(unitPrice), formatAmount(quantity * unitPrice),
    ];
    const lines = cells.map((value, cellIndex) => wrap(value, columns[cellIndex] - 3));
    const rowHeight = Math.max(8, ...lines.map((cellLines) => cellLines.length * 3.2 + 2.8));
    if (y + rowHeight > pageHeight - 30) {
      pdf.addPage();
      y = 19;
      drawHeader();
    }
    let x = margin;
    cells.forEach((value, cellIndex) => {
      pdf.setFont("helvetica", "normal").setFontSize(7.8).setTextColor(...navy);
      pdf.text(lines[cellIndex], cellIndex >= 3 && cellIndex !== 4 ? x + columns[cellIndex] - 3 : cellIndex === 4 ? x + columns[cellIndex] / 2 : x + 1.2, y + 3, {
        maxWidth: columns[cellIndex] - 2.4,
        align: cellIndex === 4 ? "center" : cellIndex >= 3 ? "right" : "left",
        lineHeightFactor: 1.08,
      });
      x += columns[cellIndex];
    });
    y += rowHeight;
    pdf.setDrawColor(...line).setLineWidth(0.25);
    pdf.line(margin, y, pageWidth - margin, y);
    let separatorX = margin;
    columns.slice(0, -1).forEach((columnWidth) => {
      separatorX += columnWidth;
      pdf.setDrawColor(232, 237, 243).setLineWidth(0.15).line(separatorX, y - rowHeight, separatorX, y);
    });
  }

  y += 3;
  const totalRight = pageWidth - margin - 3;
  const totalValueWidth = 40;
  const totalLabelRight = totalRight - totalValueWidth - 4;
  const amountRow = (label: string, value: string, bold = false) => {
    ensureSpace(6);
    pdf.setFont("helvetica", bold ? "bold" : "normal").setFontSize(bold ? 8.8 : 8).setTextColor(...navy);
    pdf.text(label, totalLabelRight, y, { maxWidth: 48, align: "right" });
    pdf.text(value, totalRight, y, { maxWidth: totalValueWidth, align: "right" });
    y += 4.8;
  };
  amountRow("Jumlah Total", formatRFQOfferMoney(baseAmount));
  amountRow(`PPN ${rate}%`, taxEnabled ? formatRFQOfferMoney(amount) : formatRFQOfferMoney(0));
  amountRow("Grand Total", formatRFQOfferMoney(grandTotal), true);
  field("Terbilang", spellRFQOfferRupiah(grandTotal));

  const productsWithImages = items.map((item, index) => ({
    name: products.find((product) => product.id === draft.catalogProductIds[String(item.id)])?.name || item.name || `Produk ${index + 1}`,
    image: input.productImageDataUrls?.[String(item.id)] ?? null,
  }));
  if (productsWithImages.length) {
    section("Dokumentasi produk");
    const gap = 3;
    const cardWidth = (contentWidth - gap * 3) / 4;
    const cardHeight = 51;
    const imageBoxHeight = cardWidth - 2;
    for (let start = 0; start < productsWithImages.length; start += 4) {
      ensureSpace(cardHeight + 2);
      const rowY = y;
      productsWithImages.slice(start, start + 4).forEach((product, column) => {
        const x = margin + column * (cardWidth + gap);
        pdf.setDrawColor(...line).setLineWidth(0.3).setFillColor(250, 251, 253);
        pdf.roundedRect(x, rowY, cardWidth, cardHeight, 1.5, 1.5, "FD");
        const imageX = x + 1;
        const imageY = rowY + 1;
        const imageWidth = cardWidth - 2;
        if (product.image) {
          try {
            const format = product.image.startsWith("data:image/png") ? "PNG" : "JPEG";
            const properties = pdf.getImageProperties(product.image);
            const scale = Math.min(imageWidth / properties.width, imageBoxHeight / properties.height);
            const drawWidth = properties.width * scale;
            const drawHeight = properties.height * scale;
            pdf.addImage(product.image, format, imageX + (imageWidth - drawWidth) / 2, imageY + (imageBoxHeight - drawHeight) / 2, drawWidth, drawHeight, undefined, "FAST");
          } catch {
            pdf.setFont("helvetica", "normal").setFontSize(6.5).setTextColor(...muted);
            pdf.text("Gambar tidak tersedia", x + cardWidth / 2, rowY + 18, { align: "center", maxWidth: imageWidth });
          }
        } else {
          pdf.setFont("helvetica", "normal").setFontSize(6.5).setTextColor(...muted);
          pdf.text("Gambar tidak tersedia", x + cardWidth / 2, rowY + 18, { align: "center", maxWidth: imageWidth });
        }
        const nameLines = wrap(product.name, cardWidth - 4).slice(0, 2);
        pdf.setFont("helvetica", "bold").setFontSize(6.7).setTextColor(...navy);
        pdf.text(nameLines, x + cardWidth / 2, rowY + 44, { align: "center", maxWidth: cardWidth - 4, lineHeightFactor: 1.05 });
      });
      y = rowY + cardHeight + 3;
    }
  }

  section("Jangka waktu dan komitmen");
  const today = new Date();
  const submittedDay = Date.parse(`${today.toISOString().slice(0, 10)}T00:00:00Z`);
  const validDay = Date.parse(`${draft.validUntil}T00:00:00Z`);
  const validityDays = Number.isFinite(submittedDay) && Number.isFinite(validDay) ? Math.max(0, Math.ceil((validDay - submittedDay) / 86_400_000)) : 0;
  field("Masa berlaku penawaran", `${validityDays ? `${validityDays} hari, sampai ` : ""}${formatRFQOfferDate(draft.validUntil)}`);
  field("Waktu pelaksanaan", `${draft.durationDays || "-"} hari sejak SPK diterbitkan`);
  if (!paymentAccount) field("Akun pembayaran", "Belum ditentukan.");
  else if (paymentAccount.account_type === "BANK") {
    field("Akun pembayaran", [paymentAccount.bank_name, `No. rekening ${paymentAccount.account_number || "-"}`, `Atas nama ${paymentAccount.account_holder_name || "-"}`].join(" · "));
  } else {
    field("Akun pembayaran", `${paymentAccount.account_name}${paymentAccount.account_code ? ` (${paymentAccount.account_code})` : ""} · Akun Kas`);
  }

  const specifications = [text(rfq.scope), text(draft.technicalSpecification)].filter(Boolean);
  if (!specifications.length) specifications.push("Tidak ada spesifikasi teknis tambahan.");
  const firstSpecificationHeight = wrap(specifications[0], contentWidth).length * 4.2 + 2;
  ensureSpace(13 + firstSpecificationHeight);
  section("Spesifikasi Teknis");
  specifications.forEach((specification) => paragraph(specification, "justify"));

  section("Dokumen pendukung");
  const fileNames = [...new Set(supportingFileNames.map((name) => name.trim()).filter(Boolean))];
  if (!fileNames.length) field("Lampiran", "Tidak ada dokumen pendukung.");
  else fileNames.forEach((name, index) => field(`${index + 1}.`, name));

  ensureSpace(54);
  y += 2;
  pdf.setDrawColor(...line).setLineWidth(0.35).line(margin, y, pageWidth - margin, y);
  y += 6;
  paragraph("Demikian penawaran ini kami sampaikan. Atas perhatian dan kerja samanya, kami ucapkan terima kasih.");
  y += 2;
  pdf.setFont("helvetica", "normal").setFontSize(8).setTextColor(...muted);
  pdf.text(`Dibuat pada tanggal : ${new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date())}`, margin, y);
  y += 5;
  pdf.setFont("helvetica", "normal").setFontSize(8.2).setTextColor(...navy);
  pdf.text("Hormat kami,", margin, y);
  y += 17;
  pdf.setFont("helvetica", "bold").setFontSize(9).setTextColor(...navy);
  pdf.text(bidderUnitName || bidderName, margin, y, { maxWidth: contentWidth / 2 });

  const pageCount = pdf.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page);
    const footerY = pageHeight - 9;
    addLogo(input.systemLogoDataUrl, margin, footerY - 8, 8);
    pdf.setFont("helvetica", "normal").setFontSize(6.6).setTextColor(...muted);
    const systemLabel = [text(input.systemName) || "Aruna", text(input.systemTagline)].filter(Boolean).join(" · ");
    pdf.text(systemLabel, margin + 10, footerY - 1.5, { maxWidth: contentWidth - 45 });
    pdf.text(`${page}/${pageCount}`, pageWidth - margin, footerY - 1.5, { align: "right" });
  }
  return pdf.output("blob");
}
