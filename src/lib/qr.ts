import QRCode from "qrcode";

export function qrDataUrl(text: string) {
  return QRCode.toDataURL(text, { margin: 1, width: 280, color: { dark: "#16130f", light: "#ffffff" } });
}
