import { CheckCircle2, Search, ShieldCheck, UserCheck } from 'lucide-react';
import { getColorThemeById, getTemplateById } from '../constants/templates';

export default function ThemePreviewCard({
  storeName,
  locality,
  city,
  storeType,
  drugLicenseNumber,
  pharmacistName,
  templateId,
  colorTheme,
  storeImagePreview,
}) {
  const theme = getColorThemeById(colorTheme);
  const template = getTemplateById(templateId);
  const isHindi = template.id === 'hindi-bilingual';
  const isHospital = storeType === 'hospital';

  return (
    <div className="rounded-2xl border border-[#E5E5E3] bg-[#F8F8F7] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#525252]">
            Live Theme Preview Strip
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#525252]">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: theme.hex }}
          />
          <span className="font-medium text-[#0A0A0A]">{template.name}</span>
          <span>•</span>
          <span>{theme.name}</span>
        </div>
      </div>

      {/* Miniature Public Storefront Preview */}
      <div className="rounded-xl border border-[#E5E5E3] bg-white overflow-hidden shadow-xs">
        {/* Accent Header Strip */}
        <div
          className="px-4 py-3 text-white flex flex-wrap items-center justify-between gap-3"
          style={{ backgroundColor: theme.hex }}
        >
          <div className="flex items-center gap-3 min-w-0">
            {storeImagePreview && (
              <img
                src={storeImagePreview}
                alt="Store preview"
                className="w-10 h-10 rounded-lg object-cover border border-white/25 shrink-0"
              />
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white/90">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isHindi
                    ? 'UPFSDA सत्यापित फ़ार्मेसी • Verified'
                    : 'UPFSDA Verified Storefront'}
                </span>
              </div>
              <p className="mt-1 text-sm sm:text-base font-semibold truncate">
                {storeName?.trim() || 'Pharmacy Store Name'}
              </p>
              <p className="text-xs text-white/85 truncate">
                {locality?.trim() || 'Locality'},{' '}
                {city?.trim() || '(city_name)'}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 backdrop-blur-xs px-2.5 py-1 text-[11px] font-medium text-white shrink-0">
            <CheckCircle2 className="w-3 h-3" />
            {isHospital ? 'Hospital Pharmacy' : 'Retail Medical'}
          </span>
        </div>

        {/* Compliance + Stock Preview Strip */}
        <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <div className="flex items-center gap-2.5 text-xs">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: theme.softBg, color: theme.hex }}
            >
              <UserCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-[#737373]">
                {isHindi ? 'लाइसेंस व फार्मासिस्ट' : 'Licence & Pharmacist'}
              </p>
              <p className="font-medium text-[#0A0A0A] truncate">
                {drugLicenseNumber?.trim() || 'Drug Licence No.'} •{' '}
                {pharmacistName?.trim() || 'Reg. Pharmacist'}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[#EAEAE8] bg-[#FAFAFA] px-3 py-2 flex items-center gap-2 text-xs text-[#737373]">
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {isHindi
                ? 'दवाई खोजें / Search medicine...'
                : 'Search medicine / दवाई खोजें...'}
            </span>
          </div>

          <div className="flex sm:justify-end">
            <span
              className="inline-flex items-center rounded-lg px-2.5 py-1.5 text-[11px] font-medium border"
              style={{
                backgroundColor: theme.softBg,
                borderColor: theme.border,
                color: theme.hex,
              }}
            >
              {isHospital
                ? 'Columns: Brand, Salt, Mfr, PTR & PTC'
                : 'Columns: Medicine, Brand/Salt, Stock (PTR Hidden)'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
