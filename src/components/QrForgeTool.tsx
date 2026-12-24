import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, ShieldCheck } from "lucide-react";
import { buildVCardPayload, triggerFileDownload } from "../lib/qr-utils";

type QrMode = "url" | "text" | "email" | "vcard";
type EccLevel = "L" | "M" | "Q" | "H";

const COLOR_PRESETS = [
  { id: "slate", label: "Slate", dark: "#111827", light: "#FFFFFF" },
  { id: "cobalt", label: "Cobalt", dark: "#1D4ED8", light: "#FFFFFF" },
  { id: "forest", label: "Forest", dark: "#065F46", light: "#FFFFFF" },
  { id: "inverted", label: "Dark Card", dark: "#F8FAFC", light: "#0F172A" },
] as const;

export function QrForgeTool() {
  const [mode, setMode] = useState<QrMode>("url");
  const [urlValue, setUrlValue] = useState("https://jwforge.com");
  const [textValue, setTextValue] = useState("Hello from jwforge.com");
  const [emailTo, setEmailTo] = useState("hello@jwforge.com");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [vcard, setVcard] = useState({
    firstName: "Jay",
    lastName: "",
    organization: "jwforge",
    phone: "",
    email: "hello@jwforge.com",
    website: "https://jwforge.com",
  });

  const [ecc, setEcc] = useState<EccLevel>("M");
  const [presetId, setPresetId] = useState<(typeof COLOR_PRESETS)[number]["id"]>("slate");
  const [exportSize, setExportSize] = useState<number>(1024);
  const [includeMargin, setIncludeMargin] = useState(true);
  const [svgMarkup, setSvgMarkup] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const activeColors =
    COLOR_PRESETS.find((p) => p.id === presetId) ?? COLOR_PRESETS[0];

  const payload = useMemo(() => {
    if (mode === "url") return urlValue.trim();
    if (mode === "text") return textValue;
    if (mode === "email") {
      if (!emailTo.trim()) return "";
      const params = new URLSearchParams();
      if (emailSubject.trim()) params.set("subject", emailSubject.trim());
      if (emailBody.trim()) params.set("body", emailBody.trim());
      const query = params.toString();
      return `mailto:${emailTo.trim()}${query ? `?${query}` : ""}`;
    }
    const hasAnyVCard = Object.values(vcard).some((v) => v.trim().length > 0);
    return hasAnyVCard ? buildVCardPayload(vcard) : "";
  }, [mode, urlValue, textValue, emailTo, emailSubject, emailBody, vcard]);

  useEffect(() => {
    let cancelled = false;
    if (!payload) {
      setSvgMarkup("");
      return;
    }

    QRCode.toString(payload, {
      type: "svg",
      errorCorrectionLevel: ecc,
      margin: includeMargin ? 2 : 0,
      color: { dark: activeColors.dark, light: activeColors.light },
    })
      .then((svg) => {
        if (!cancelled) setSvgMarkup(svg);
      })
      .catch(() => {
        if (!cancelled) setSvgMarkup("");
      });

    return () => {
      cancelled = true;
    };
  }, [payload, ecc, includeMargin, activeColors]);

  function announce(msg: string) {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(""), 2500);
  }

  function handleDownloadSvg() {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    triggerFileDownload(blob, `jwforge-qr-${mode}.svg`);
    announce("Downloaded SVG file.");
  }

  async function handleDownloadPng() {
    if (!payload) return;
    const canvas = document.createElement("canvas");
    await QRCode.toCanvas(canvas, payload, {
      width: exportSize,
      errorCorrectionLevel: ecc,
      margin: includeMargin ? 2 : 0,
      color: { dark: activeColors.dark, light: activeColors.light },
    });
    canvas.toBlob((blob) => {
      if (!blob) return;
      triggerFileDownload(blob, `jwforge-qr-${mode}-${exportSize}px.png`);
      announce(`Downloaded ${exportSize}px PNG.`);
    }, "image/png");
  }

  async function handleCopySvg() {
    if (!svgMarkup) return;
    try {
      await navigator.clipboard.writeText(svgMarkup);
      announce("SVG markup copied to clipboard.");
    } catch {
      announce("Could not access clipboard.");
    }
  }

  return (
    <div className="tool-grid">
      {/* Inputs */}
      <section className="bento-card" aria-label="QR code content and options">
        <div className="field-stack">
          <div className="field-group">
            <span className="field-label">Content Type</span>
            <div className="segmented-bar" role="group" aria-label="QR content type">
              {(
                [
                  ["url", "URL"],
                  ["text", "Text"],
                  ["email", "Email"],
                  ["vcard", "Contact"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className="segmented-btn"
                  aria-pressed={mode === id}
                  onClick={() => setMode(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {mode === "url" && (
            <div className="field-group">
              <label htmlFor="qr-url" className="field-label">
                Website URL
              </label>
              <input
                id="qr-url"
                type="url"
                className="input"
                value={urlValue}
                onChange={(e) => setUrlValue(e.target.value)}
                placeholder="https://example.com"
              />
            </div>
          )}

          {mode === "text" && (
            <div className="field-group">
              <label htmlFor="qr-text" className="field-label">
                Plain Text
              </label>
              <textarea
                id="qr-text"
                className="textarea"
                style={{ minBlockSize: "7.5rem" }}
                value={textValue}
                onChange={(e) => setTextValue(e.target.value)}
                placeholder="Type any text to encode..."
              />
            </div>
          )}

          {mode === "email" && (
            <div className="field-stack">
              <div className="field-group">
                <label htmlFor="qr-email-to" className="field-label">
                  Recipient Email
                </label>
                <input
                  id="qr-email-to"
                  type="email"
                  className="input"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  placeholder="hello@jwforge.com"
                />
              </div>
              <div className="field-group">
                <label htmlFor="qr-email-subject" className="field-label">
                  Subject (optional)
                </label>
                <input
                  id="qr-email-subject"
                  type="text"
                  className="input"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label htmlFor="qr-email-body" className="field-label">
                  Message (optional)
                </label>
                <textarea
                  id="qr-email-body"
                  className="textarea"
                  style={{ minBlockSize: "5.5rem" }}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                />
              </div>
            </div>
          )}

          {mode === "vcard" && (
            <div className="field-stack">
              <div className="field-row-2">
                <div className="field-group">
                  <label htmlFor="vc-first" className="field-label">
                    First Name
                  </label>
                  <input
                    id="vc-first"
                    type="text"
                    className="input"
                    value={vcard.firstName}
                    onChange={(e) =>
                      setVcard((prev) => ({ ...prev, firstName: e.target.value }))
                    }
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="vc-last" className="field-label">
                    Last Name
                  </label>
                  <input
                    id="vc-last"
                    type="text"
                    className="input"
                    value={vcard.lastName}
                    onChange={(e) =>
                      setVcard((prev) => ({ ...prev, lastName: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="field-row-2">
                <div className="field-group">
                  <label htmlFor="vc-org" className="field-label">
                    Organization
                  </label>
                  <input
                    id="vc-org"
                    type="text"
                    className="input"
                    value={vcard.organization}
                    onChange={(e) =>
                      setVcard((prev) => ({ ...prev, organization: e.target.value }))
                    }
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="vc-phone" className="field-label">
                    Phone
                  </label>
                  <input
                    id="vc-phone"
                    type="tel"
                    className="input"
                    value={vcard.phone}
                    onChange={(e) =>
                      setVcard((prev) => ({ ...prev, phone: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="field-row-2">
                <div className="field-group">
                  <label htmlFor="vc-email" className="field-label">
                    Email
                  </label>
                  <input
                    id="vc-email"
                    type="email"
                    className="input"
                    value={vcard.email}
                    onChange={(e) =>
                      setVcard((prev) => ({ ...prev, email: e.target.value }))
                    }
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="vc-url" className="field-label">
                    Website
                  </label>
                  <input
                    id="vc-url"
                    type="url"
                    className="input"
                    value={vcard.website}
                    onChange={(e) =>
                      setVcard((prev) => ({ ...prev, website: e.target.value }))
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* Style & ECC Controls */}
          <div className="field-row-2">
            <div className="field-group">
              <label htmlFor="qr-ecc" className="field-label">
                Error Correction
              </label>
              <select
                id="qr-ecc"
                className="select"
                value={ecc}
                onChange={(e) => setEcc(e.target.value as EccLevel)}
              >
                <option value="L">Low (7%)</option>
                <option value="M">Medium (15% · Balanced)</option>
                <option value="Q">Quartile (25%)</option>
                <option value="H">High (30% · Print safe)</option>
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="qr-size" className="field-label">
                PNG Export Size
              </label>
              <select
                id="qr-size"
                className="select"
                value={exportSize}
                onChange={(e) => setExportSize(Number(e.target.value))}
              >
                <option value={512}>512 × 512 px</option>
                <option value={1024}>1024 × 1024 px</option>
                <option value={2048}>2048 × 2048 px</option>
              </select>
            </div>
          </div>

          <div className="field-group">
            <span className="field-label">Contrast-Safe Color Preset</span>
            <div className="swatch-row" role="group" aria-label="QR color preset">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="swatch-btn"
                  aria-pressed={presetId === preset.id}
                  onClick={() => setPresetId(preset.id)}
                >
                  <span
                    className="swatch-dot"
                    style={{ backgroundColor: preset.dark }}
                    aria-hidden="true"
                  />
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={includeMargin}
              onChange={(e) => setIncludeMargin(e.target.checked)}
            />
            <span>Include quiet-zone border (recommended for scanning)</span>
          </label>
        </div>
      </section>

      {/* Preview & Export */}
      <section className="bento-card" aria-label="QR code preview and export">
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "1rem",
          }}
        >
          <div
            className="qr-frame"
            style={{
              backgroundColor: activeColors.light,
              inlineSize: "min(100%, 17.5rem)",
            }}
          >
            {payload && svgMarkup ? (
              <div
                role="img"
                aria-label="Generated QR code"
                style={{ inlineSize: "100%", blockSize: "100%" }}
                dangerouslySetInnerHTML={{ __html: svgMarkup }}
              />
            ) : (
              <p className="field-hint" style={{ textAlign: "center" }}>
                Enter content to generate a QR code.
              </p>
            )}
          </div>

          <div className="pill-row">
            <span className="pill">{payload.length} chars</span>
            <span className="pill">ECC: {ecc}</span>
            <span className="pill pill-success">
              <ShieldCheck size={13} aria-hidden="true" />
              <span>Local SVG</span>
            </span>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.5rem" }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleDownloadPng}
              disabled={!payload}
            >
              <Download size={16} aria-hidden="true" />
              <span>Download PNG</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleDownloadSvg}
              disabled={!payload}
            >
              <Download size={16} aria-hidden="true" />
              <span>Download SVG</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleCopySvg}
              disabled={!payload}
            >
              {statusMessage.includes("copied") ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <Copy size={16} aria-hidden="true" />
              )}
              <span>Copy SVG</span>
            </button>
          </div>

          <p className="field-hint" aria-live="polite" style={{ margin: 0 }}>
            {statusMessage || "Static QR codes never expire and never redirect through third parties."}
          </p>
        </div>
      </section>
    </div>
  );
}
