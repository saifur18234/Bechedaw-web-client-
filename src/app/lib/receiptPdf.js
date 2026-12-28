// Minimal valid PDF generator for order receipts (no external dependency).
// Produces a single-page PDF with the standard Helvetica fonts. All text is
// sanitized to ASCII (PDF WinAnsi limitations, e.g. the ৳ sign -> "BDT").

function clean(value) {
  return String(value ?? "")
    .replace(/[^\x20-\x7E]/g, "?")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .trim();
}

function money(amount, currency) {
  const cur = clean((currency || "BDT").toUpperCase()) || "BDT";
  return `${cur} ${Number(amount || 0).toLocaleString("en-IN")}`;
}

export function buildReceiptPdf(order) {
  const lines = [
    { text: "Bechedaw.com", size: 22, bold: true, gap: 0 },
    { text: "Payment Receipt", size: 13, bold: false, gap: 2 },
    { text: "", size: 10, gap: 14 },
    { text: `Order: ${clean(order.id)}`, size: 11 },
    { text: `Date: ${clean(order.createdAt ? new Date(order.createdAt).toLocaleString() : "")}`, size: 11 },
    { text: `Product: ${clean(order.listingTitle || order.listing?.title || "")}`, size: 11 },
    { text: `Amount: ${money(order.amount, order.currency)}`, size: 11, bold: true },
    { text: `Payment status: ${clean(order.paymentStatus || "")}`, size: 11 },
    { text: `Order status: ${clean(order.status || "")}`, size: 11 },
    { text: `Transaction: ${clean(order.transactionId || "-")}`, size: 11 },
    { text: "", size: 10, gap: 8 },
    { text: `Buyer: ${clean(order.buyer?.name || "")} <${clean(order.buyer?.email || "")}>`, size: 11 },
    { text: `Seller: ${clean(order.seller?.name || "")} <${clean(order.seller?.email || "")}>`, size: 11 },
    { text: `Shipping: ${clean([order.shippingAddress?.name, order.shippingAddress?.phone, order.shippingAddress?.address].filter(Boolean).join(", "))}`, size: 11 },
    { text: "", size: 10, gap: 8 },
    { text: "Thank you for shopping on Bechedaw.com.", size: 10 },
  ].filter((l) => l.text !== "" || l.gap);

  let y = 780;
  const commands = [];
  for (const line of lines) {
    y -= (line.gap || 0) + line.size + 6;
    if (!line.text) continue;
    commands.push(`BT /${line.bold ? "F2" : "F1"} ${line.size} Tf 50 ${Math.round(y)} Td (${line.text}) Tj ET`);
  }
  const stream = commands.join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>`,
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  ];

  const parts = ["%PDF-1.4\n"];
  const offsets = [0];
  let byteLen = parts[0].length;
  objects.forEach((body, i) => {
    offsets.push(byteLen);
    const chunk = `${i + 1} 0 obj\n${body}\nendobj\n`;
    parts.push(chunk);
    byteLen += chunk.length;
  });
  const xrefPos = byteLen;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  parts.push(`${xref}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`);

  return new TextEncoder().encode(parts.join(""));
}
