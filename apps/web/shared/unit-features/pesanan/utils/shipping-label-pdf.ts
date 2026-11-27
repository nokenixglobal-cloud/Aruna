import type { Order } from "../types/Orders.types";

type ShippingDraft = {
  courier?: string;
  service?: string;
  tracking_number?: string;
};

function valueOr(value: unknown, fallback: string): string {
  const text = String(value ?? "").trim();
  return text || fallback;
}

export async function createShippingLabelPdf(
  order: Order,
  draft: ShippingDraft,
): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [100, 150],
    compress: true,
  });
  const pageWidth = 100;
  const left = 7;
  const right = 93;
  const center = pageWidth / 2;
  const courier = valueOr(draft.courier, valueOr(order.shipping_courier, "Kurir toko"));
  const service = valueOr(draft.service, valueOr(order.shipping_service, "Layanan pengiriman"));
  const trackingNumber = valueOr(draft.tracking_number, String(order.shipping_tracking_number ?? ""));

  pdf.setTextColor(24, 34, 48);
  pdf.setDrawColor(24, 34, 48);
  pdf.setLineWidth(0.45);
  pdf.roundedRect(3, 3, 94, 144, 1.2, 1.2);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8);
  pdf.text("ARUNA MARKETPLACE", left, 11);
  pdf.line(left, 15, right, 15);

  pdf.setFontSize(7);
  pdf.setTextColor(71, 84, 103);
  pdf.text("KURIR", center, 21, { align: "center" });
  pdf.setTextColor(24, 34, 48);
  pdf.setFontSize(17);
  pdf.text(pdf.splitTextToSize(courier, 82).slice(0, 2), center, 29, { align: "center" });
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(71, 84, 103);
  pdf.text(pdf.splitTextToSize(service, 82).slice(0, 1), center, 37, { align: "center" });
  pdf.setTextColor(24, 34, 48);
  pdf.line(left, 42, right, 42);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7);
  pdf.setTextColor(71, 84, 103);
  pdf.text("NOMOR RESI", center, 48, { align: "center" });
  pdf.setTextColor(24, 34, 48);
  if (trackingNumber) {
    pdf.setFont("courier", "bold");
    pdf.setFontSize(15);
    pdf.text(pdf.splitTextToSize(trackingNumber, 82).slice(0, 2), center, 56, { align: "center" });
  } else {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.text("DIISI OLEH EKSPEDISI", center, 56, { align: "center" });
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7);
    pdf.setTextColor(71, 84, 103);
    pdf.text("Resi dicatat setelah paket diserahkan", center, 61, { align: "center" });
  }
  pdf.setTextColor(24, 34, 48);
  pdf.setLineDashPattern([1.2, 1.2], 0);
  pdf.line(left, 66, right, 66);
  pdf.setLineDashPattern([], 0);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7);
  pdf.setTextColor(71, 84, 103);
  pdf.text("KEPADA", left, 73);
  pdf.setTextColor(24, 34, 48);
  pdf.setFontSize(12);
  const recipientName = pdf.splitTextToSize(valueOr(order.customer_name, "Penerima"), 84).slice(0, 2);
  pdf.text(recipientName, left, 81);

  const nameBottom = 81 + Math.max(0, recipientName.length - 1) * 5;
  pdf.setFontSize(9);
  pdf.text(valueOr(order.customer_phone, "-"), left, nameBottom + 6);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  const addressLines = pdf.splitTextToSize(valueOr(order.customer_address, "Alamat belum tersedia"), 84).slice(0, 5);
  pdf.text(addressLines, left, nameBottom + 13);

  pdf.setDrawColor(152, 162, 179);
  pdf.line(left, 130, right, 130);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7);
  pdf.setTextColor(71, 84, 103);
  pdf.text("NOMOR PESANAN", left, 136);
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(24, 34, 48);
  pdf.text(pdf.splitTextToSize(valueOr(order.order_number, "-"), 49).slice(0, 1), right, 136, { align: "right" });
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(6.5);
  pdf.setTextColor(71, 84, 103);
  pdf.text("Pastikan alamat dan nomor penerima benar", center, 143, { align: "center" });

  return pdf.output("blob");
}
