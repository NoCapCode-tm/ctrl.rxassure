import { useRef, useState } from 'react';
import { Camera, Loader2, Trash2, UploadCloud } from 'lucide-react';

export default function ImageUploadField({
  id,
  stepNumber,
  title,
  subtitle,
  required = true,
  previewUrl,
  cdnUrl,
  fileMeta,
  uploading = false,
  error = '',
  onFileSelect,
  onRemove,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (file) => {
    if (file && onFileSelect) {
      onFileSelect(file);
    }
  };

  const handleClear = () => {
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    onRemove?.();
  };

  return (
    <div
      id={id}
      tabIndex={-1}
      className="rounded-2xl border border-[#E5E5E3] bg-[#FAFAFA] p-4 sm:p-5 flex flex-col justify-between gap-4 focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]/15"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#0A0A0A] text-white text-[10px] font-semibold tabular-nums shrink-0">
              {stepNumber}
            </span>
            <label
              htmlFor={`${id}-input`}
              className="text-sm font-semibold text-[#0A0A0A]"
            >
              {title}{' '}
              {required && <span className="text-rose-600">*</span>}
            </label>
          </div>
          <p className="mt-1 text-xs text-[#6B6B6A] leading-relaxed">
            {subtitle}
          </p>
        </div>
      </div>

      <input
        ref={inputRef}
        id={`${id}-input`}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => handleFileChange(e.target.files?.[0])}
        className="sr-only"
      />

      {!previewUrl ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFileChange(e.dataTransfer.files?.[0]);
          }}
          className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
            isDragging
              ? 'border-[#0A0A0A] bg-white'
              : error
                ? 'border-rose-300 bg-rose-50/50'
                : 'border-[#DCDCD9] bg-white hover:border-[#A3A3A0]'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-[#F5F5F4] border border-[#E5E5E3] flex items-center justify-center mx-auto">
            <UploadCloud className="w-5 h-5 text-[#0A0A0A]" />
          </div>
          <p className="mt-3 text-xs sm:text-sm font-medium text-[#0A0A0A]">
            Drag &amp; drop image or choose file
          </p>
          <p className="mt-1 text-[11px] text-[#737373]">
            JPG, PNG, WebP up to 5 MB • Uploads to Cloudinary CDN (no Base64)
          </p>
          <div className="mt-3.5">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#0A0A0A] text-white text-xs sm:text-sm font-medium hover:bg-[#1F1F1F] transition-colors"
            >
              <Camera className="w-4 h-4" />
              <span>Upload {title}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#E5E5E3] bg-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={previewUrl}
              alt={`${title} preview`}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-[#E5E5E3] shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-[#0A0A0A] truncate">
                {fileMeta?.name || 'uploaded-image.jpg'}
              </p>
              <p className="text-xs text-[#737373] mt-0.5">
                {fileMeta?.sizeLabel || 'Ready'} •{' '}
                {uploading ? (
                  <span className="text-[#0A0A0A] font-medium">
                    Uploading to Cloudinary...
                  </span>
                ) : (
                  <span className="text-emerald-700 font-medium">
                    CDN URL Ready
                  </span>
                )}
              </p>
              {cdnUrl && !uploading && (
                <p className="text-[11px] font-mono text-[#737373] truncate mt-1">
                  {cdnUrl}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center justify-center min-h-[44px] px-3.5 rounded-xl border border-[#E5E5E3] bg-white hover:bg-[#F5F5F4] text-xs font-medium text-[#0A0A0A] disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'Replace'
              )}
            </button>
            <button
              type="button"
              disabled={uploading}
              onClick={handleClear}
              className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-[#E5E5E3] bg-white hover:bg-rose-50 hover:border-rose-200 text-[#525252] hover:text-rose-700"
              aria-label={`Remove ${title}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}
