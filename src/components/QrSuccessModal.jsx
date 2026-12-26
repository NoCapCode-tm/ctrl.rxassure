import { useEffect, useId, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  LayoutDashboard,
  Plus,
  X,
} from 'lucide-react';
import { buildPublicUrl } from '../utils/formatters';
import { getColorThemeById, getTemplateById } from '../constants/templates';

export default function QrSuccessModal({
  store,
  mode = 'created',
  onClose,
  onAddAnother,
  onGoToDashboard,
}) {
  const [copied, setCopied] = useState(false);
  const qrCanvasId = useId();

  useEffect(() => {
    if (!store) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [store, onClose]);

  if (!store) return null;

  const publicUrl = buildPublicUrl({
    stateCode: store.stateCode || 'up',
    city: store.city || '',
    storeSlug: store.storeSlug || '',
    withProtocol: true,
  });

  const displayUrl = buildPublicUrl({
    stateCode: store.stateCode || 'up',
    city: store.city || '',
    storeSlug: store.storeSlug || '',
    withProtocol: false,
  });

  const theme = getColorThemeById(store.colorTheme);
  const template = getTemplateById(store.templateId);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard API restricted
      setCopied(false);
    }
  };

  const handleDownloadPng = () => {
    const sourceCanvas = document.getElementById(qrCanvasId);
    if (!sourceCanvas) return;

    // Export a crisp print-ready PNG card with store title, UPFSDA badge, QR code, and URL
    const width = 900;
    const height = 1140;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = width;
    exportCanvas.height = height;
    const ctx = exportCanvas.getContext('2d');

    if (!ctx) {
      const link = document.createElement('a');
      link.download = `${store.storeSlug || 'rxassure'}-qr.png`;
      link.href = sourceCanvas.toDataURL('image/png');
      link.click();
      return;
    }

    // Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Outer frame
    ctx.strokeStyle = '#E5E5E3';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, width - 48, height - 48);

    // Top accent bar
    ctx.fillStyle = theme.hex || '#0A0A0A';
    ctx.fillRect(24, 24, width - 48, 22);

    // Brand / Compliance badge
    ctx.fillStyle = '#0A0A0A';
    ctx.fillRect(72, 92, 340, 44);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 18px Inter, -apple-system, sans-serif';
    ctx.fillText('UPFSDA VERIFIED TRANSPARENCY', 92, 120);

    // Store Name
    ctx.fillStyle = '#0A0A0A';
    ctx.font = '700 42px Inter, -apple-system, sans-serif';
    const storeTitle = store.storeName || 'Registered Pharmacy';
    ctx.fillText(storeTitle.slice(0, 32), 72, 198);

    // Locality + Drug Licence
    ctx.fillStyle = '#525252';
    ctx.font = '500 24px Inter, -apple-system, sans-serif';
    ctx.fillText(
      `${store.locality || ''}${store.locality && store.city ? ', ' : ''}${
        store.city ? store.city.toUpperCase() : ''
      }`,
      72,
      242,
    );

    ctx.fillStyle = '#737373';
    ctx.font = '500 20px Inter, -apple-system, sans-serif';
    ctx.fillText(`Drug Licence: ${store.drugLicenseNumber || '—'}`, 72, 282);

    // QR Code container
    const qrBoxSize = 520;
    const qrX = (width - qrBoxSize) / 2;
    const qrY = 330;
    ctx.fillStyle = '#F8F8F7';
    ctx.fillRect(qrX - 24, qrY - 24, qrBoxSize + 48, qrBoxSize + 48);
    ctx.strokeStyle = '#E5E5E3';
    ctx.lineWidth = 2;
    ctx.strokeRect(qrX - 24, qrY - 24, qrBoxSize + 48, qrBoxSize + 48);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sourceCanvas, qrX, qrY, qrBoxSize, qrBoxSize);

    // Scan prompt
    ctx.fillStyle = '#0A0A0A';
    ctx.font = '600 26px Inter, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCAN FOR LIVE MEDICINE STOCK & LICENCE', width / 2, 945);

    // Printed URL
    ctx.fillStyle = theme.hex || '#0A0A0A';
    ctx.font = '600 22px Inter, -apple-system, sans-serif';
    ctx.fillText(displayUrl, width / 2, 995);

    // Footer disclaimer
    ctx.fillStyle = '#737373';
    ctx.font = '400 17px Inter, -apple-system, sans-serif';
    ctx.fillText(
      'Powered by RxAssure • UPFSDA Circular FSDA/OC/2026-27/3208',
      width / 2,
      1062,
    );

    const link = document.createElement('a');
    link.download = `${store.storeSlug || 'pharmacy'}-counter-qr.png`;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white border border-[#E5E5E3] shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-[#EEEEEC]">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <span className="inline-flex items-center rounded-md bg-[#0A0A0A] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white">
                {mode === 'created' ? 'Store Live' : 'Counter QR Standee'}
              </span>
              <h2
                id="qr-modal-title"
                className="mt-1.5 text-lg sm:text-xl font-semibold tracking-tight text-[#0A0A0A]"
              >
                {mode === 'created'
                  ? 'Pharmacy Onboarded Successfully'
                  : store.storeName}
              </h2>
              <p className="text-xs sm:text-sm text-[#6B6B6A] mt-0.5">
                {store.storeName} • {store.locality}
                {store.city ? `, ${store.city.toUpperCase()}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 -mt-1 rounded-xl text-[#737373] hover:bg-[#F5F5F4] hover:text-[#0A0A0A]"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* QR Showcase */}
          <div className="rounded-2xl bg-[#F8F8F7] border border-[#E9E9E7] p-5 flex flex-col items-center text-center">
            <div className="rounded-2xl bg-white p-4 border border-[#E5E5E3] shadow-xs">
              <QRCodeCanvas
                id={qrCanvasId}
                value={publicUrl}
                size={200}
                level="H"
                includeMargin
                bgColor="#FFFFFF"
                fgColor="#0A0A0A"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E5E3] px-3 py-1 text-xs font-medium text-[#262626]">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: theme.hex }}
                />
                {template.name} • {theme.name}
              </span>
              <span className="inline-flex items-center rounded-full bg-white border border-[#E5E5E3] px-3 py-1 text-xs font-medium text-[#525252]">
                {store.storeType === 'hospital'
                  ? 'Hospital Pharmacy'
                  : 'Retail Medical Store'}
              </span>
            </div>
          </div>

          {/* Live Public URL & Copy */}
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1.5">
              Permanent Public URL (Locked to Counter QR)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1 min-h-[44px] rounded-xl border border-[#E5E5E3] bg-[#F8F8F7] px-3.5 flex items-center justify-between gap-2 overflow-hidden">
                <span className="text-xs sm:text-sm font-medium text-[#0A0A0A] truncate">
                  {publicUrl}
                </span>
                <a
                  href={publicUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 text-[#525252] hover:text-[#0A0A0A] p-1"
                  title="Open public portal"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#E5E5E3] bg-white hover:bg-[#F5F5F4] text-sm font-medium text-[#0A0A0A] transition-colors shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Primary QR Download */}
          <button
            type="button"
            onClick={handleDownloadPng}
            className="w-full min-h-[46px] rounded-xl bg-[#0A0A0A] hover:bg-[#1F1F1F] text-white text-sm font-medium px-4 flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download QR PNG</span>
          </button>

          {/* Footer Navigation Actions */}
          {mode === 'created' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={onAddAnother}
                className="min-h-[44px] rounded-xl border border-[#E5E5E3] bg-white hover:bg-[#F5F5F4] text-sm font-medium text-[#0A0A0A] px-4 flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Another Pharmacy</span>
              </button>
              <button
                type="button"
                onClick={onGoToDashboard}
                className="min-h-[44px] rounded-xl border border-[#E5E5E3] bg-[#F8F8F7] hover:bg-[#EEEEEC] text-sm font-medium text-[#0A0A0A] px-4 flex items-center justify-center gap-2 transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Go to Dashboard</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] rounded-xl border border-[#E5E5E3] bg-white hover:bg-[#F5F5F4] text-sm font-medium text-[#0A0A0A] px-4 transition-colors"
            >
              Close Preview
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
