import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  Check,
  Info,
  Loader2,
  Lock,
  RefreshCw,
  RotateCcw,
  Store,
} from 'lucide-react';
import ImageUploadField from '../components/ImageUploadField';
import QrSuccessModal from '../components/QrSuccessModal';
import ThemePreviewCard from '../components/ThemePreviewCard';
import {
  COLOR_THEMES,
  STATE_OPTIONS,
  UP_CITY_SUGGESTIONS,
  WEBSITE_TEMPLATES,
} from '../constants/templates';
import { createStore, uploadImage } from '../services/api';
import { buildPublicUrl, slugify } from '../utils/formatters';

const INITIAL_FORM = {
  storeType: 'retail',
  storeName: '',
  stateCode: 'up',
  city: '',
  locality: '',
  storeSlug: '',
  address: '',
  registeredMobile: '',
  gstNumber: '',
  drugLicenseNumber: '',
  licenseHolderName: '',
  licenseValidTill: '',
  pharmacistName: '',
  pharmacistRegNumber: '',
  storeImageUrl: '',
  ownerImageUrl: '',
  templateId: 'classic-medical',
  colorTheme: 'clinical-emerald',
};

const GST_REGEX =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

function TemplateMiniDiagram({ templateId, active }) {
  const barColor = active ? 'bg-white/90' : 'bg-[#0A0A0A]/80';
  const blockColor = active ? 'bg-white/25' : 'bg-[#E5E5E3]';
  const lineColor = active ? 'bg-white/20' : 'bg-[#EEEEEC]';

  if (templateId === 'hospital-clinical') {
    return (
      <div className="space-y-1.5 w-full">
        <div className={`h-2 w-12 rounded-full ${barColor}`} />
        <div className="grid grid-cols-4 gap-1">
          <div className={`h-2 rounded-xs ${blockColor}`} />
          <div className={`h-2 rounded-xs ${blockColor}`} />
          <div className={`h-2 rounded-xs ${blockColor}`} />
          <div className={`h-2 rounded-xs ${blockColor}`} />
        </div>
        <div className={`h-2 w-full rounded-xs ${lineColor}`} />
        <div className={`h-2 w-full rounded-xs ${lineColor}`} />
      </div>
    );
  }

  if (templateId === 'modern-trust') {
    return (
      <div className="space-y-1.5 w-full">
        <div className={`h-2.5 w-14 rounded-full ${barColor}`} />
        <div className="grid grid-cols-2 gap-1.5">
          <div className={`h-5 rounded-md ${blockColor}`} />
          <div className={`h-5 rounded-md ${blockColor}`} />
        </div>
      </div>
    );
  }

  if (templateId === 'compact-ledger') {
    return (
      <div className="space-y-1 w-full">
        <div className={`h-1.5 w-10 rounded-full ${barColor}`} />
        <div className={`h-1.5 w-full rounded-xs ${lineColor}`} />
        <div className={`h-1.5 w-full rounded-xs ${lineColor}`} />
        <div className={`h-1.5 w-full rounded-xs ${lineColor}`} />
        <div className={`h-1.5 w-3/4 rounded-xs ${lineColor}`} />
      </div>
    );
  }

  if (templateId === 'hindi-bilingual') {
    return (
      <div className="space-y-1.5 w-full">
        <div className="flex items-center justify-between gap-1">
          <div className={`h-2 w-12 rounded-full ${barColor}`} />
          <span
            className={`text-[9px] font-bold leading-none ${
              active ? 'text-white/90' : 'text-[#525252]'
            }`}
          >
            अ
          </span>
        </div>
        <div className={`h-2.5 w-full rounded-sm ${blockColor}`} />
        <div className={`h-2 w-4/5 rounded-xs ${lineColor}`} />
      </div>
    );
  }

  return (
    <div className="space-y-1.5 w-full">
      <div className={`h-2.5 w-16 rounded-full ${barColor}`} />
      <div className={`h-3 w-full rounded-md ${blockColor}`} />
      <div className={`h-2 w-3/4 rounded-xs ${lineColor}`} />
    </div>
  );
}

export default function AddPharmacyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const prefillDraft = location.state?.prefillDraft || null;

  const [form, setForm] = useState(INITIAL_FORM);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Image 1: Store Image state
  const [storeImagePreview, setStoreImagePreview] = useState('');
  const [storeImageMeta, setStoreImageMeta] = useState(null);
  const [uploadingStoreImage, setUploadingStoreImage] = useState(false);

  // Image 2: Owner or Main Representative Image state
  const [ownerImagePreview, setOwnerImagePreview] = useState('');
  const [ownerImageMeta, setOwnerImageMeta] = useState(null);
  const [uploadingOwnerImage, setUploadingOwnerImage] = useState(false);

  const [createdStore, setCreatedStore] = useState(null);

  useEffect(() => {
    if (!prefillDraft) return;
    const pType =
      prefillDraft.pharmacy?.pharmacyType === 'hospital' ? 'hospital' : 'retail';
    const storefrontUrl = prefillDraft.images?.storefrontImageUrl || '';
    const ownerUrl = prefillDraft.images?.ownerPharmacistImageUrl || '';
    setForm((prev) => ({
      ...prev,
      storeType: pType,
      storeName: prefillDraft.pharmacy?.pharmacyName || prev.storeName,
      city: prefillDraft.pharmacy?.city || prev.city,
      address: prefillDraft.pharmacy?.fullAddress || prev.address,
      registeredMobile: (prefillDraft.owner?.mobileNumber || '').slice(-10),
      drugLicenseNumber: prefillDraft.pharmacy?.drugLicenseNumber || prev.drugLicenseNumber,
      licenseHolderName: prefillDraft.owner?.fullName || prev.licenseHolderName,
      storeImageUrl: storefrontUrl || prev.storeImageUrl,
      ownerImageUrl: ownerUrl || prev.ownerImageUrl,
      templateId: prefillDraft.requirements?.preferredTemplateId || prev.templateId,
      colorTheme: prefillDraft.requirements?.preferredColorTheme || prev.colorTheme,
    }));
    if (storefrontUrl) {
      setStoreImagePreview(storefrontUrl);
      setStoreImageMeta({ name: 'draft-storefront.jpg', sizeLabel: 'From Draft' });
    }
    if (ownerUrl) {
      setOwnerImagePreview(ownerUrl);
      setOwnerImageMeta({ name: 'draft-owner.jpg', sizeLabel: 'From Draft' });
    }
  }, [prefillDraft]);

  useEffect(() => {
    return () => {
      if (storeImagePreview) URL.revokeObjectURL(storeImagePreview);
    };
  }, [storeImagePreview]);

  useEffect(() => {
    return () => {
      if (ownerImagePreview) URL.revokeObjectURL(ownerImagePreview);
    };
  }, [ownerImagePreview]);

  // Auto-generate storeSlug from storeName + locality unless manually edited
  useEffect(() => {
    if (slugManuallyEdited) return;
    const combined = [form.storeName, form.locality]
      .filter((v) => v && v.trim())
      .join(' ');
    setForm((prev) => ({
      ...prev,
      storeSlug: slugify(combined),
    }));
  }, [form.storeName, form.locality, slugManuallyEdited]);

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSlugChange = (val) => {
    setSlugManuallyEdited(true);
    updateField('storeSlug', slugify(val));
  };

  const handleResyncSlug = () => {
    setSlugManuallyEdited(false);
    const combined = [form.storeName, form.locality]
      .filter((v) => v && v.trim())
      .join(' ');
    updateField('storeSlug', slugify(combined));
  };

  const handleMobileChange = (val) => {
    const digitsOnly = val.replace(/\D/g, '').slice(0, 10);
    updateField('registeredMobile', digitsOnly);
  };

  const handleGstChange = (val) => {
    const cleaned = val.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 15);
    updateField('gstNumber', cleaned);
  };

  const handleImageUpload = async ({
    file,
    category,
    fieldKey,
    currentPreview,
    setPreview,
    setMeta,
    setUploading,
  }) => {
    if (!file) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next[fieldKey];
      return next;
    });

    const localUrl = URL.createObjectURL(file);
    if (currentPreview) URL.revokeObjectURL(currentPreview);
    setPreview(localUrl);
    setMeta({
      name: file.name,
      sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
    });

    setUploading(true);
    try {
      const { url } = await uploadImage(file, category);
      updateField(fieldKey, url);
    } catch (err) {
      setPreview('');
      setMeta(null);
      updateField(fieldKey, '');
      setErrors((prev) => ({
        ...prev,
        [fieldKey]: err.message || 'Unable to upload image.',
      }));
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = ({
    fieldKey,
    currentPreview,
    setPreview,
    setMeta,
  }) => {
    if (currentPreview) URL.revokeObjectURL(currentPreview);
    setPreview('');
    setMeta(null);
    updateField(fieldKey, '');
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!form.storeType) {
      nextErrors.storeType = 'Select Retail Medical Store or Hospital Pharmacy.';
    }
    if (!form.storeName.trim()) {
      nextErrors.storeName =
        'Store / Firm Name (matching Drug Licence) is required.';
    }
    if (!slugify(form.city)) {
      nextErrors.city = 'City name is required to build the store URL.';
    }
    if (!form.locality.trim()) {
      nextErrors.locality = 'Locality / Area is required.';
    }
    if (!form.storeSlug.trim() || form.storeSlug.trim().length < 3) {
      nextErrors.storeSlug =
        'Enter a valid store URL slug (at least 3 characters).';
    }
    if (!form.address.trim() || form.address.trim().length < 8) {
      nextErrors.address = 'Enter the complete licensed premises address.';
    }
    if (!/^[6-9]\d{9}$/.test(form.registeredMobile)) {
      nextErrors.registeredMobile =
        'Enter a valid 10-digit Indian mobile number.';
    }
    if (form.gstNumber.trim() && !GST_REGEX.test(form.gstNumber.trim())) {
      nextErrors.gstNumber =
        'GST number must follow standard 15-character format (e.g. 09ABCDE1234F1Z5).';
    }
    if (!form.drugLicenseNumber.trim()) {
      nextErrors.drugLicenseNumber =
        'Drug Licence Number(s) (Form 20/21) is required.';
    }
    if (!form.licenseHolderName.trim()) {
      nextErrors.licenseHolderName = "Licence Holder's Full Name is required.";
    }
    if (!form.licenseValidTill) {
      nextErrors.licenseValidTill = 'Licence Validity Date is required.';
    }
    if (!form.pharmacistName.trim()) {
      nextErrors.pharmacistName =
        'Registered Pharmacist Full Name is required.';
    }
    if (!form.pharmacistRegNumber.trim()) {
      nextErrors.pharmacistRegNumber =
        'Pharmacist UPPC Registration Number is required.';
    }
    if (!form.storeImageUrl) {
      nextErrors.storeImageUrl =
        'Upload a clear photograph of the store.';
    }
    if (!form.ownerImageUrl) {
      nextErrors.ownerImageUrl =
        'Upload a clear photograph of the owner or main representative.';
    }

    setErrors(nextErrors);
    const firstErrorKey = Object.keys(nextErrors)[0];
    if (firstErrorKey) {
      requestAnimationFrame(() => {
        const el =
          document.getElementById(firstErrorKey) ||
          document.querySelector('[aria-invalid="true"]');
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el?.focus?.({ preventScroll: true });
      });
      return false;
    }
    return true;
  };

  const handleReset = () => {
    handleRemoveImage({
      fieldKey: 'storeImageUrl',
      currentPreview: storeImagePreview,
      setPreview: setStoreImagePreview,
      setMeta: setStoreImageMeta,
    });
    handleRemoveImage({
      fieldKey: 'ownerImageUrl',
      currentPreview: ownerImagePreview,
      setPreview: setOwnerImagePreview,
      setMeta: setOwnerImageMeta,
    });
    setForm(INITIAL_FORM);
    setSlugManuallyEdited(false);
    setErrors({});
    setSubmitError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (uploadingStoreImage || uploadingOwnerImage) {
      setSubmitError(
        'Please wait for image uploads to finish before submitting.',
      );
      return;
    }

    if (!validateForm()) {
      setSubmitError('Please fix the highlighted required fields below.');
      return;
    }

    const payload = {
      storeType: form.storeType,
      storeName: form.storeName.trim(),
      stateCode: form.stateCode,
      city: slugify(form.city),
      locality: form.locality.trim(),
      storeSlug: slugify(form.storeSlug),
      address: form.address.trim(),
      registeredMobile: form.registeredMobile.trim(),
      gstNumber: form.gstNumber.trim().toUpperCase(),
      drugLicenseNumber: form.drugLicenseNumber.trim(),
      licenseHolderName: form.licenseHolderName.trim(),
      licenseValidTill: form.licenseValidTill,
      pharmacistName: form.pharmacistName.trim(),
      pharmacistRegNumber: form.pharmacistRegNumber.trim(),
      storeImageUrl: form.storeImageUrl,
      ownerImageUrl: form.ownerImageUrl,
      pharmacistPhotoUrl: form.ownerImageUrl,
      templateId: form.templateId,
      colorTheme: form.colorTheme,
    };

    setSubmitting(true);
    try {
      const savedStore = await createStore(payload);
      setCreatedStore(savedStore);
    } catch (err) {
      if (err.status === 409) {
        setErrors((prev) => ({
          ...prev,
          storeSlug: err.message,
        }));
      }
      setSubmitError(err.message || 'Unable to create pharmacy record.');
    } finally {
      setSubmitting(false);
    }
  };

  const citySegment = slugify(form.city) || '(city_name)';
  const livePreviewUrl = buildPublicUrl({
    stateCode: form.stateCode,
    city: form.city,
    storeSlug: form.storeSlug,
    withProtocol: true,
  });

  const inputClass = (fieldName) =>
    [
      'w-full min-h-[44px] rounded-xl border bg-white px-3.5 text-sm text-[#0A0A0A] placeholder:text-[#A3A3A0] focus:outline-none focus:ring-2 transition-colors',
      errors[fieldName]
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
        : 'border-[#E5E5E3] focus:border-[#0A0A0A] focus:ring-[#0A0A0A]/10',
    ].join(' ');

  return (
    <>
      <Helmet>
        <title>Add Pharmacy</title>
        <meta
          name="description"
          content="Onboard UPFSDA-compliant retail medical stores and hospital pharmacies onto RxAssure."
        />
        <link
          rel="canonical"
          href="https://ctrl.rxassure.store/add-pharmacy"
        />
      </Helmet>

      <div className="space-y-6 lg:space-y-8">
        {/* Editorial Header */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center rounded-md bg-[#0A0A0A] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
              UPFSDA • FSDA/OC/2026-27/3208
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#0A0A0A]">
              Pharmacy onboarding.
            </h2>
            <p className="mt-1 text-sm text-[#6B6B6A] max-w-2xl">
              Register medical stores and hospital pharmacies for instant public
              compliance portals and counter QR standees.
            </p>
          </div>

          <Link
            to="/"
            className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl border border-[#E5E5E3] bg-white hover:bg-[#F5F5F4] text-sm font-medium text-[#0A0A0A] transition-colors shrink-0"
          >
            View Submissions
          </Link>
        </section>

        {submitError && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm text-rose-800 flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {/* SECTION 01: Store Identity & Routing */}
          <section className="rounded-2xl bg-white border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.03)] p-5 sm:p-8">
            <div className="flex items-center justify-between gap-3 pb-5 border-b border-[#EEEEEC]">
              <div>
                <h3 className="text-base sm:text-lg font-semibold tracking-tight text-[#0A0A0A]">
                  Store Identity &amp; Routing
                </h3>
                <p className="text-xs text-[#737373] mt-0.5">
                  Multi-tenant route format: up.rxassure.store/(city_name)/store_name
                </p>
              </div>
              <span className="w-7 h-7 rounded-full border border-[#E5E5E3] bg-[#FAFAFA] text-xs font-medium text-[#525252] flex items-center justify-center tabular-nums shrink-0">
                01
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Store Type Segmented Radio Cards */}
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-[#262626] mb-2">
                  Store Type <span className="text-rose-600">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      id: 'retail',
                      title: 'Retail Medical Store',
                      desc: 'Customer counter chemist • Hides PTR & wholesale margin publicly',
                      icon: Store,
                    },
                    {
                      id: 'hospital',
                      title: 'Hospital Pharmacy',
                      desc: 'In-patient / hospital wing • Exposes Manufacturer, PTR & PTC columns',
                      icon: Building2,
                    },
                  ].map((option) => {
                    const Icon = option.icon;
                    const active = form.storeType === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => updateField('storeType', option.id)}
                        className={`text-left rounded-xl border p-4 transition-all min-h-[44px] flex items-start gap-3 ${
                          active
                            ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white shadow-xs'
                            : 'border-[#E5E5E3] bg-white hover:bg-[#FAFAFA] text-[#0A0A0A]'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-white/15 text-white'
                              : 'bg-[#F5F5F4] text-[#0A0A0A]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold">
                              {option.title}
                            </span>
                            {active && <Check className="w-4 h-4 shrink-0" />}
                          </div>
                          <p
                            className={`mt-1 text-xs leading-relaxed ${
                              active ? 'text-white/80' : 'text-[#737373]'
                            }`}
                          >
                            {option.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#6B6B6A]">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Hospital pharmacies require PTR/PTC pricing columns on their
                    public site; Retail hides PTR.
                  </span>
                </p>
              </div>

              {/* Store Name */}
              <div>
                <label
                  htmlFor="storeName"
                  className="block text-xs font-medium text-[#262626] mb-1.5"
                >
                  Store / Firm Name (as per Drug Licence){' '}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  id="storeName"
                  type="text"
                  aria-invalid={Boolean(errors.storeName)}
                  value={form.storeName}
                  onChange={(e) => updateField('storeName', e.target.value)}
                  placeholder="Enter exact registered firm name"
                  className={inputClass('storeName')}
                />
                {errors.storeName && (
                  <p className="mt-1.5 text-xs text-rose-600">
                    {errors.storeName}
                  </p>
                )}
              </div>

              {/* Locality */}
              <div>
                <label
                  htmlFor="locality"
                  className="block text-xs font-medium text-[#262626] mb-1.5"
                >
                  Locality / Area <span className="text-rose-600">*</span>
                </label>
                <input
                  id="locality"
                  type="text"
                  aria-invalid={Boolean(errors.locality)}
                  value={form.locality}
                  onChange={(e) => updateField('locality', e.target.value)}
                  placeholder="Enter market, road, or locality"
                  className={inputClass('locality')}
                />
                {errors.locality && (
                  <p className="mt-1.5 text-xs text-rose-600">
                    {errors.locality}
                  </p>
                )}
              </div>

              {/* State */}
              <div>
                <label
                  htmlFor="stateCode"
                  className="block text-xs font-medium text-[#262626] mb-1.5"
                >
                  State
                </label>
                <select
                  id="stateCode"
                  value={form.stateCode}
                  onChange={(e) => updateField('stateCode', e.target.value)}
                  className={inputClass('stateCode')}
                >
                  {STATE_OPTIONS.map((st) => (
                    <option key={st.code} value={st.code}>
                      {st.name} ({st.code}.rxassure.store)
                    </option>
                  ))}
                </select>
              </div>

              {/* City (No default prefill) */}
              <div>
                <label
                  htmlFor="city"
                  className="block text-xs font-medium text-[#262626] mb-1.5"
                >
                  City Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="city"
                  type="text"
                  list="up-cities-list"
                  aria-invalid={Boolean(errors.city)}
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="Enter city name (sets /(city_name)/ in URL)"
                  className={inputClass('city')}
                />
                <datalist id="up-cities-list">
                  {UP_CITY_SUGGESTIONS.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
                {errors.city && (
                  <p className="mt-1.5 text-xs text-rose-600">{errors.city}</p>
                )}
              </div>

              {/* URL Slug */}
              <div className="md:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="storeSlug"
                    className="block text-xs font-medium text-[#262626]"
                  >
                    Permanent URL Slug <span className="text-rose-600">*</span>
                  </label>
                  {slugManuallyEdited && (
                    <button
                      type="button"
                      onClick={handleResyncSlug}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#525252] hover:text-[#0A0A0A]"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Auto-generate from Store + Locality</span>
                    </button>
                  )}
                </div>

                <div
                  className={`flex flex-col sm:flex-row sm:items-center rounded-xl border bg-white overflow-hidden focus-within:ring-2 ${
                    errors.storeSlug
                      ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-500/15'
                      : 'border-[#E5E5E3] focus-within:border-[#0A0A0A] focus-within:ring-[#0A0A0A]/10'
                  }`}
                >
                  <span className="px-3.5 py-2.5 sm:py-0 text-xs sm:text-sm text-[#737373] bg-[#F8F8F7] border-b sm:border-b-0 sm:border-r border-[#E5E5E3] sm:min-h-[44px] flex items-center shrink-0">
                    https://{form.stateCode}.rxassure.store/{citySegment}/
                  </span>
                  <input
                    id="storeSlug"
                    type="text"
                    aria-invalid={Boolean(errors.storeSlug)}
                    value={form.storeSlug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    placeholder="store_name"
                    className="flex-1 min-h-[44px] px-3.5 text-sm font-medium text-[#0A0A0A] placeholder:text-[#A3A3A0] focus:outline-none"
                  />
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B6B6A]">
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <Lock className="w-3.5 h-3.5 text-[#737373] shrink-0" />
                    <span className="truncate">
                      Route pattern:{' '}
                      <strong className="font-medium text-[#0A0A0A]">
                        {livePreviewUrl}
                      </strong>
                    </span>
                  </span>
                  {errors.storeSlug && (
                    <span className="text-rose-600">{errors.storeSlug}</span>
                  )}
                </div>
              </div>

              {/* Registered Mobile */}
              <div>
                <label
                  htmlFor="registeredMobile"
                  className="block text-xs font-medium text-[#262626] mb-1.5"
                >
                  Registered Mobile Number (10-digit){' '}
                  <span className="text-rose-600">*</span>
                </label>
                <div
                  className={`flex items-center rounded-xl border bg-white overflow-hidden focus-within:ring-2 transition-colors ${
                    errors.registeredMobile
                      ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-500/15'
                      : 'border-[#E5E5E3] focus-within:border-[#0A0A0A] focus-within:ring-[#0A0A0A]/10'
                  }`}
                >
                  <span className="min-h-[44px] px-3.5 bg-[#F8F8F7] border-r border-[#E5E5E3] text-sm font-medium text-[#525252] flex items-center">
                    +91
                  </span>
                  <input
                    id="registeredMobile"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    aria-invalid={Boolean(errors.registeredMobile)}
                    value={form.registeredMobile}
                    onChange={(e) => handleMobileChange(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="flex-1 min-h-[44px] px-3.5 text-sm text-[#0A0A0A] placeholder:text-[#A3A3A0] focus:outline-none tabular-nums"
                  />
                </div>
                {errors.registeredMobile && (
                  <p className="mt-1.5 text-xs text-rose-600">
                    {errors.registeredMobile}
                  </p>
                )}
              </div>

              {/* GST Number (Optional) */}
              <div>
                <label
                  htmlFor="gstNumber"
                  className="block text-xs font-medium text-[#262626] mb-1.5"
                >
                  GST Number{' '}
                  <span className="text-[#8A8A87] font-normal">(Optional)</span>
                </label>
                <input
                  id="gstNumber"
                  type="text"
                  maxLength={15}
                  aria-invalid={Boolean(errors.gstNumber)}
                  value={form.gstNumber}
                  onChange={(e) => handleGstChange(e.target.value)}
                  placeholder="15-character GSTIN"
                  className={`${inputClass('gstNumber')} font-mono uppercase`}
                />
                {errors.gstNumber && (
                  <p className="mt-1.5 text-xs text-rose-600">
                    {errors.gstNumber}
                  </p>
                )}
              </div>

              {/* Full Licensed Premises Address */}
              <div className="md:col-span-2">
                <label
                  htmlFor="address"
                  className="block text-xs font-medium text-[#262626] mb-1.5"
                >
                  Full Licensed Premises Address{' '}
                  <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="address"
                  rows={3}
                  aria-invalid={Boolean(errors.address)}
                  value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="Enter complete licensed premises address with PIN code"
                  className={`w-full rounded-xl border bg-white p-3.5 text-sm text-[#0A0A0A] placeholder:text-[#A3A3A0] focus:outline-none focus:ring-2 transition-colors ${
                    errors.address
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                      : 'border-[#E5E5E3] focus:border-[#0A0A0A] focus:ring-[#0A0A0A]/10'
                  }`}
                />
                {errors.address && (
                  <p className="mt-1.5 text-xs text-rose-600">
                    {errors.address}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* SECTION 02: UPFSDA Licence & Pharmacist Details */}
          <section className="rounded-2xl bg-white border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.03)] p-5 sm:p-8">
            <div className="flex items-center justify-between gap-3 pb-5 border-b border-[#EEEEEC]">
              <div>
                <h3 className="text-base sm:text-lg font-semibold tracking-tight text-[#0A0A0A]">
                  UPFSDA Licence &amp; Pharmacist Details
                </h3>
                <p className="text-xs text-[#737373] mt-0.5">
                  Mandatory statutory licence and pharmacist registration details
                </p>
              </div>
              <span className="w-7 h-7 rounded-full border border-[#E5E5E3] bg-[#FAFAFA] text-xs font-medium text-[#525252] flex items-center justify-center tabular-nums shrink-0">
                02
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="drugLicenseNumber"
                  className="block text-xs font-medium text-[#262626] mb-1.5"
                >
                  Drug Licence Number(s) (Form 20 / Form 21){' '}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  id="drugLicenseNumber"
                  type="text"
                  aria-invalid={Boolean(errors.drugLicenseNumber)}
                  value={form.drugLicenseNumber}
                  onChange={(e) =>
                    updateField('drugLicenseNumber', e.target.value)
                  }
                  placeholder="Enter Form 20 / Form 21 licence number(s)"
                  className={inputClass('drugLicenseNumber')}
                />
                {errors.drugLicenseNumber && (
                  <p className="mt-1.5 text-xs text-rose-600">
                    {errors.drugLicenseNumber}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="licenseHolderName"
                  className="block text-xs font-medium text-[#262626] mb-1.5"
                >
                  Licence Holder&apos;s Full Name{' '}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  id="licenseHolderName"
                  type="text"
                  aria-invalid={Boolean(errors.licenseHolderName)}
                  value={form.licenseHolderName}
                  onChange={(e) =>
                    updateField('licenseHolderName', e.target.value)
                  }
                  placeholder="Enter licence holder full name"
                  className={inputClass('licenseHolderName')}
                />
                {errors.licenseHolderName && (
                  <p className="mt-1.5 text-xs text-rose-600">
                    {errors.licenseHolderName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="licenseValidTill"
                  className="block text-xs font-medium text-[#262626] mb-1.5"
                >
                  Licence Validity Date <span className="text-rose-600">*</span>
                </label>
                <input
                  id="licenseValidTill"
                  type="date"
                  aria-invalid={Boolean(errors.licenseValidTill)}
                  value={form.licenseValidTill}
                  onChange={(e) =>
                    updateField('licenseValidTill', e.target.value)
                  }
                  className={inputClass('licenseValidTill')}
                />
                {errors.licenseValidTill && (
                  <p className="mt-1.5 text-xs text-rose-600">
                    {errors.licenseValidTill}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pharmacistName"
                  className="block text-xs font-medium text-[#262626] mb-1.5"
                >
                  Registered Pharmacist Full Name{' '}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  id="pharmacistName"
                  type="text"
                  aria-invalid={Boolean(errors.pharmacistName)}
                  value={form.pharmacistName}
                  onChange={(e) =>
                    updateField('pharmacistName', e.target.value)
                  }
                  placeholder="Enter registered pharmacist full name"
                  className={inputClass('pharmacistName')}
                />
                {errors.pharmacistName && (
                  <p className="mt-1.5 text-xs text-rose-600">
                    {errors.pharmacistName}
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="pharmacistRegNumber"
                  className="block text-xs font-medium text-[#262626] mb-1.5"
                >
                  Pharmacist UPPC Registration Number{' '}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  id="pharmacistRegNumber"
                  type="text"
                  aria-invalid={Boolean(errors.pharmacistRegNumber)}
                  value={form.pharmacistRegNumber}
                  onChange={(e) =>
                    updateField('pharmacistRegNumber', e.target.value)
                  }
                  placeholder="Enter UP Pharmacy Council registration number"
                  className={inputClass('pharmacistRegNumber')}
                />
                {errors.pharmacistRegNumber && (
                  <p className="mt-1.5 text-xs text-rose-600">
                    {errors.pharmacistRegNumber}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* SECTION 03: Two Image Upload Sections (Store + Owner / Main Representative) */}
          <section className="rounded-2xl bg-white border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.03)] p-5 sm:p-8">
            <div className="flex items-center justify-between gap-3 pb-5 border-b border-[#EEEEEC]">
              <div>
                <h3 className="text-base sm:text-lg font-semibold tracking-tight text-[#0A0A0A]">
                  Store &amp; Representative Images
                </h3>
                <p className="text-xs text-[#737373] mt-0.5">
                  Upload 1. Storefront photograph and 2. Owner or Main
                  Representative photograph
                </p>
              </div>
              <span className="w-7 h-7 rounded-full border border-[#E5E5E3] bg-[#FAFAFA] text-xs font-medium text-[#525252] flex items-center justify-center tabular-nums shrink-0">
                03
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5 2xl:gap-6">
              <ImageUploadField
                id="storeImageUrl"
                stepNumber="1"
                title="Store Image"
                subtitle="Clear exterior or counter view of the pharmacy store showing signage."
                required
                previewUrl={storeImagePreview}
                cdnUrl={form.storeImageUrl}
                fileMeta={storeImageMeta}
                uploading={uploadingStoreImage}
                error={errors.storeImageUrl}
                onFileSelect={(file) =>
                  handleImageUpload({
                    file,
                    category: 'stores',
                    fieldKey: 'storeImageUrl',
                    currentPreview: storeImagePreview,
                    setPreview: setStoreImagePreview,
                    setMeta: setStoreImageMeta,
                    setUploading: setUploadingStoreImage,
                  })
                }
                onRemove={() =>
                  handleRemoveImage({
                    fieldKey: 'storeImageUrl',
                    currentPreview: storeImagePreview,
                    setPreview: setStoreImagePreview,
                    setMeta: setStoreImageMeta,
                  })
                }
              />

              <ImageUploadField
                id="ownerImageUrl"
                stepNumber="2"
                title="Owner or Main Representative Image"
                subtitle="Clear portrait photograph of the store owner, licence holder, or main representative."
                required
                previewUrl={ownerImagePreview}
                cdnUrl={form.ownerImageUrl}
                fileMeta={ownerImageMeta}
                uploading={uploadingOwnerImage}
                error={errors.ownerImageUrl}
                onFileSelect={(file) =>
                  handleImageUpload({
                    file,
                    category: 'owners',
                    fieldKey: 'ownerImageUrl',
                    currentPreview: ownerImagePreview,
                    setPreview: setOwnerImagePreview,
                    setMeta: setOwnerImageMeta,
                    setUploading: setUploadingOwnerImage,
                  })
                }
                onRemove={() =>
                  handleRemoveImage({
                    fieldKey: 'ownerImageUrl',
                    currentPreview: ownerImagePreview,
                    setPreview: setOwnerImagePreview,
                    setMeta: setOwnerImageMeta,
                  })
                }
              />
            </div>
          </section>

          {/* SECTION 04: Website Template & Color Theme */}
          <section className="rounded-2xl bg-white border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.03)] p-5 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-3 pb-5 border-b border-[#EEEEEC]">
              <div>
                <h3 className="text-base sm:text-lg font-semibold tracking-tight text-[#0A0A0A]">
                  Website Template &amp; Color Theme
                </h3>
                <p className="text-xs text-[#737373] mt-0.5">
                  5 compliant storefront layouts × 6 accent color themes (30
                  combinations)
                </p>
              </div>
              <span className="w-7 h-7 rounded-full border border-[#E5E5E3] bg-[#FAFAFA] text-xs font-medium text-[#525252] flex items-center justify-center tabular-nums shrink-0">
                04
              </span>
            </div>

            {/* Template Dropdown + Visual Mini-Cards */}
            <div className="space-y-4">
              <div className="max-w-md">
                <label
                  htmlFor="templateId"
                  className="block text-xs font-medium text-[#262626] mb-1.5"
                >
                  Website Template <span className="text-rose-600">*</span>
                </label>
                <select
                  id="templateId"
                  value={form.templateId}
                  onChange={(e) => updateField('templateId', e.target.value)}
                  className={inputClass('templateId')}
                >
                  {WEBSITE_TEMPLATES.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name} — {tpl.description}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
                {WEBSITE_TEMPLATES.map((tpl) => {
                  const active = form.templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => updateField('templateId', tpl.id)}
                      className={`text-left rounded-xl border p-3.5 transition-all flex flex-col justify-between gap-3 min-h-[124px] ${
                        active
                          ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white shadow-xs'
                          : 'border-[#E5E5E3] bg-[#FAFAFA] hover:bg-white hover:border-[#CFCFCB] text-[#0A0A0A]'
                      }`}
                    >
                      <div className="w-full">
                        <div className="flex items-center justify-between gap-1.5 mb-2.5">
                          <span
                            className={`text-[10px] font-semibold uppercase tracking-[0.06em] px-2 py-0.5 rounded ${
                              active
                                ? 'bg-white/15 text-white'
                                : 'bg-white border border-[#E5E5E3] text-[#525252]'
                            }`}
                          >
                            {tpl.badge}
                          </span>
                          {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </div>
                        <TemplateMiniDiagram
                          templateId={tpl.id}
                          active={active}
                        />
                      </div>

                      <div>
                        <p className="text-xs font-semibold">{tpl.name}</p>
                        <p
                          className={`text-[11px] mt-0.5 leading-snug ${
                            active ? 'text-white/75' : 'text-[#737373]'
                          }`}
                        >
                          {tpl.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color Theme Swatch Picker */}
            <div>
              <label className="block text-xs font-medium text-[#262626] mb-2.5">
                Color Theme <span className="text-rose-600">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
                {COLOR_THEMES.map((theme) => {
                  const active = form.colorTheme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => updateField('colorTheme', theme.id)}
                      className={`min-h-[48px] rounded-xl border px-3 py-2.5 flex items-center gap-2.5 text-left transition-all ${
                        active
                          ? 'border-[#0A0A0A] bg-[#F8F8F7] ring-1 ring-[#0A0A0A]'
                          : 'border-[#E5E5E3] bg-white hover:bg-[#FAFAFA]'
                      }`}
                    >
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 border border-black/10"
                        style={{ backgroundColor: theme.hex }}
                      >
                        {active && (
                          <Check className="w-3.5 h-3.5 text-white" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#0A0A0A] truncate">
                          {theme.name}
                        </p>
                        <p className="text-[10px] font-mono text-[#737373]">
                          {theme.hex}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Theme Preview Strip */}
            <ThemePreviewCard
              storeName={form.storeName}
              locality={form.locality}
              city={form.city}
              storeType={form.storeType}
              drugLicenseNumber={form.drugLicenseNumber}
              pharmacistName={form.pharmacistName}
              templateId={form.templateId}
              colorTheme={form.colorTheme}
              storeImagePreview={storeImagePreview}
            />
          </section>

          {/* Bottom Action Bar */}
          <div className="rounded-2xl bg-white border border-[#E5E5E3] p-4 sm:px-6 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#E5E5E3] bg-white hover:bg-[#F5F5F4] text-sm font-medium text-[#525252] hover:text-[#0A0A0A] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Form</span>
            </button>

            <button
              type="submit"
              disabled={
                submitting || uploadingStoreImage || uploadingOwnerImage
              }
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#0A0A0A] hover:bg-[#1F1F1F] disabled:opacity-70 text-white text-sm font-medium transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Pharmacy &amp; QR...</span>
                </>
              ) : (
                <span>Create Pharmacy &amp; Generate QR</span>
              )}
            </button>
          </div>
        </form>

        {/* Success Modal */}
        <QrSuccessModal
          store={createdStore}
          mode="created"
          onClose={() => setCreatedStore(null)}
          onAddAnother={() => {
            setCreatedStore(null);
            handleReset();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onGoToDashboard={() => {
            setCreatedStore(null);
            navigate('/');
          }}
        />
      </div>
    </>
  );
}
