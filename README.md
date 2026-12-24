# QR Forge

An ad-free, **100% client-side** static QR code generator for URLs, plain text, email, and vCard contact cards. Static QR codes never expire and never redirect through third-party trackers.

**Live tool:** [jwforge.com/tools/qr](https://jwforge.com/tools/qr)

## Features

- Four built-in payload builders: **URL**, **Plain Text**, **Email (`mailto:`)**, and **Contact (vCard 3.0)**
- Error-correction level control (`L 7%`, `M 15%`, `Q 25%`, `H 30%`)
- Contrast-safe color presets and quiet-zone margin toggle
- High-resolution PNG export (`512px`, `1024px`, `2048px`), clean SVG download, and copyable SVG markup
- Zero tracking, zero telemetry, works offline

## Run Locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## License

MIT
