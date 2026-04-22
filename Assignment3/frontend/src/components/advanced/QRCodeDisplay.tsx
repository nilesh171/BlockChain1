// frontend/src/components/advanced/QRCodeDisplay.tsx
// Generates a QR code for an agreement — anyone can scan to jump to the verify page
// Uses the qrcode library (pure JS, no canvas dependencies)

import { useEffect, useRef } from "react";

interface QRCodeDisplayProps {
  agreementId: number;
  /** Base URL of the deployed DApp, e.g. https://rentalchain.app */
  baseUrl?: string;
  size?: number;
}

export default function QRCodeDisplay({
  agreementId,
  baseUrl = window.location.origin,
  size = 160,
}: QRCodeDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const verifyUrl = `${baseUrl}/?page=verify&id=${agreementId}`;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Draw the QR code using the qrcode library loaded via CDN
    // If the library isn't available, fall back to showing the URL
    if (typeof (window as unknown as { QRCode?: unknown }).QRCode !== "undefined") {
      const QRCode = (window as unknown as { QRCode: { toCanvas: (el: HTMLCanvasElement, text: string, opts: object, cb: (err: unknown) => void) => void } }).QRCode;
      QRCode.toCanvas(canvas, verifyUrl, { width: size, margin: 1, color: { dark: "#06b6d4", light: "#030712" } }, (err: unknown) => {
        if (err) console.error("QR generation failed:", err);
      });
    } else {
      // Fallback: draw a placeholder
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#1f2937";
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = "#6b7280";
        ctx.font = "11px monospace";
        ctx.textAlign = "center";
        ctx.fillText("QR unavailable", size / 2, size / 2 - 6);
        ctx.fillText("(load qrcode.js)", size / 2, size / 2 + 10);
      }
    }
  }, [agreementId, verifyUrl, size]);

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Load qrcode.js from CDN */}
      <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js" />

      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="rounded border border-cyan-800/40"
        style={{ imageRendering: "pixelated" }}
      />

      <div className="text-center">
        <div className="text-xs text-gray-500 mb-1">Scan to verify agreement #{agreementId}</div>
        <a
          href={verifyUrl}
          className="text-xs text-cyan-400 hover:underline font-mono break-all"
          target="_blank"
          rel="noopener noreferrer"
        >
          {verifyUrl}
        </a>
      </div>
    </div>
  );
}
