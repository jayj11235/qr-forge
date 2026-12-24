import { ArrowUpRight } from "lucide-react";
import { QrForgeTool } from "./components/QrForgeTool";

export function App() {
  return (
    <>
      <a href="#main-heading" className="skip-link visually-hidden">
        Skip to main content
      </a>
      <header className="site-header no-print">
        <div className="shell header-bar">
          <a href="https://jwforge.com/tools/qr" className="brand-pill">
            <span className="brand-dot" aria-hidden="true" />
            <span>jwforge</span>
          </a>
          <a
            href="https://jwforge.com/tools/qr"
            target="_blank"
            rel="noreferrer"
            className="header-cta"
          >
            <span>Live on jwforge.com</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </header>
      <main className="page-main">
        <div className="shell">
          <div className="tool-header no-print">
            <div>
              <h1 id="main-heading" tabIndex={-1} className="tool-title">
                QR Forge
              </h1>
              <p className="tool-subtitle">Ad-free, client-side QR code generator for URLs, plain text, email, and contact cards (vCard) with SVG and PNG export.</p>
            </div>
          </div>
          <QrForgeTool />
        </div>
      </main>
      <footer className="site-footer no-print">
        <div className="shell footer-inner">
          <span>100% client-side · MIT License</span>
          <div className="footer-links">
            <a href="https://jwforge.com" target="_blank" rel="noreferrer">
              jwforge.com
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
