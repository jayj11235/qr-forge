export type WifiEncryption = "WPA" | "WEP" | "nopass";

export interface WifiConfig {
  ssid: string;
  password: string;
  encryption: WifiEncryption;
  hidden: boolean;
}

/**
 * Escapes special characters per the ZXing Wi-Fi QR payload specification.
 */
export function escapeWifiValue(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

export function buildWifiPayload(config: WifiConfig): string {
  const ssid = escapeWifiValue(config.ssid.trim());
  const enc = config.encryption;
  const pass = enc === "nopass" ? "" : escapeWifiValue(config.password);
  const hiddenPart = config.hidden ? "H:true;" : "";
  const passPart = enc === "nopass" ? "" : `P:${pass};`;
  return `WIFI:T:${enc};S:${ssid};${passPart}${hiddenPart};`;
}

export interface VCardConfig {
  firstName: string;
  lastName: string;
  organization: string;
  phone: string;
  email: string;
  website: string;
}

function escapeVCard(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

export function buildVCardPayload(card: VCardConfig): string {
  const fn = [card.firstName.trim(), card.lastName.trim()].filter(Boolean).join(" ");
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVCard(card.lastName.trim())};${escapeVCard(card.firstName.trim())};;;`,
    `FN:${escapeVCard(fn)}`,
  ];
  if (card.organization.trim()) {
    lines.push(`ORG:${escapeVCard(card.organization.trim())}`);
  }
  if (card.phone.trim()) {
    lines.push(`TEL;TYPE=CELL:${card.phone.trim()}`);
  }
  if (card.email.trim()) {
    lines.push(`EMAIL:${card.email.trim()}`);
  }
  if (card.website.trim()) {
    lines.push(`URL:${card.website.trim()}`);
  }
  lines.push("END:VCARD");
  return lines.join("\n");
}

export function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
