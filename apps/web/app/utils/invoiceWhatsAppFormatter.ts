//========================================================
// D:\aruna\apps\web\app\utils\invoiceWhatsAppFormatter.ts
//========================================================

import type { InvoiceData } from "@/components/unit-tenant/invoice/InvoicePreview";

export function buildInvoiceWAMessage({
  invoiceNo,
  date,
  customerName,
  total,
}: InvoiceData) {
  return `
*INVOICE*
No Nota : ${invoiceNo}
Tanggal : ${date}

Pelanggan : ${customerName || "-"}

Total :
Rp ${total.toLocaleString("id-ID")}

Invoice ini sah dan diproses secara sistem.

Terima kasih telah mempercayakan kebutuhan Anda kepada kami 🙏
`.trim();
}
