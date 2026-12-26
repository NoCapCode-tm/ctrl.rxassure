import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Loader2,
  Package,
  Plus,
  Settings2,
  Trash2,
  X,
} from 'lucide-react';
import {
  COLOR_THEMES,
  WEBSITE_TEMPLATES,
  getColorThemeById,
} from '../constants/templates';
import {
  getStoreStock,
  saveStoreStock,
  updateStore,
} from '../services/api';
import { slugify } from '../utils/formatters';

function createEmptyMedicine(isHospital) {
  return {
    brandName: '',
    genericName: '',
    manufacturer: '',
    category: 'General Medicine',
    packSize: 'Strip of 10 Tablets',
    isGeneric: false,
    availability: 'In Stock',
    ...(isHospital ? { ptr: '', ptc: '' } : { mrp: '' }),
  };
}

export default function ManageStoreModal({
  store,
  onClose,
  onStoreUpdated,
}) {
  const [activeTab, setActiveTab] = useState('settings');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Store Settings state
  const [templateId, setTemplateId] = useState('classic-medical');
  const [colorTheme, setColorTheme] = useState('clinical-emerald');
  const [isActive, setIsActive] = useState(true);
  const [storeSlug, setStoreSlug] = useState('');
  const [forceUnlockSlug, setForceUnlockSlug] = useState(false);

  // Stock state
  const [loadingStock, setLoadingStock] = useState(false);
  const [stockItems, setStockItems] = useState([]);

  const storeId = store?.id || store?._id;
  const isHospital = store?.storeType === 'hospital';

  useEffect(() => {
    if (!store) return undefined;
    setActiveTab('settings');
    setError('');
    setSuccessMsg('');
    setTemplateId(store.templateId || 'classic-medical');
    setColorTheme(getColorThemeById(store.colorTheme).id);
    setIsActive(store.isActive !== false);
    setStoreSlug(store.storeSlug || '');
    setForceUnlockSlug(false);

    let cancelled = false;
    setLoadingStock(true);
    getStoreStock(store.id || store._id)
      .then((res) => {
        if (cancelled) return;
        const rows = Array.isArray(res?.stock) ? res.stock : [];
        setStockItems(
          rows.map((item) => ({
            brandName: item.brandName || '',
            genericName: item.genericName || '',
            manufacturer: item.manufacturer || '',
            category: item.category || 'General Medicine',
            packSize: item.packSize || 'Strip of 10 Tablets',
            isGeneric: Boolean(item.isGeneric),
            availability:
              item.availability ||
              (item.inStock === false ? 'Out of Stock' : 'In Stock'),
            mrp: item.mrp ?? '',
            ptr: item.ptr ?? '',
            ptc: item.ptc ?? '',
          })),
        );
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Unable to load store stock.');
      })
      .finally(() => {
        if (!cancelled) setLoadingStock(false);
      });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelled = true;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [store, onClose]);

  if (!store) return null;

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSaving(true);

    try {
      const payload = {
        templateId,
        colorTheme,
        isActive,
      };
      const cleanSlug = slugify(storeSlug);
      if (cleanSlug && cleanSlug !== store.storeSlug) {
        payload.storeSlug = cleanSlug;
        payload.forceUnlockSlug = forceUnlockSlug;
      }

      const updated = await updateStore(storeId, payload);
      setSuccessMsg('Store template, theme, and status updated.');
      onStoreUpdated?.(updated);
    } catch (err) {
      setError(err.message || 'Failed to update store settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStockRow = (index, field, value) => {
    setStockItems((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row)),
    );
  };

  const handleAddRow = () => {
    setStockItems((prev) => [...prev, createEmptyMedicine(isHospital)]);
  };

  const handleRemoveRow = (index) => {
    setStockItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSaveStock = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const sanitized = stockItems
      .map((item) => ({
        brandName: item.brandName.trim(),
        genericName: item.genericName.trim(),
        manufacturer: item.manufacturer.trim(),
        category: item.category.trim() || 'General Medicine',
        packSize: item.packSize.trim() || 'Strip of 10 Tablets',
        isGeneric: Boolean(item.isGeneric),
        availability: item.availability || 'In Stock',
        inStock: item.availability !== 'Out of Stock',
        ...(isHospital
          ? {
              ptr: item.ptr === '' ? null : Number(item.ptr),
              ptc: item.ptc === '' ? null : Number(item.ptc),
            }
          : {
              mrp: item.mrp === '' ? null : Number(item.mrp),
            }),
      }))
      .filter((item) => item.brandName);

    setSaving(true);
    try {
      const result = await saveStoreStock(storeId, sanitized, 'replace');
      setSuccessMsg(
        `Saved ${result.count ?? sanitized.length} medicine items & refreshed stock timestamp.`,
      );
      onStoreUpdated?.({
        ...store,
        lastStockUpdatedAt:
          result.lastStockUpdatedAt || new Date().toISOString(),
      });
    } catch (err) {
      setError(err.message || 'Failed to update weekly medicine stock.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manage-store-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl rounded-2xl bg-white border border-[#E5E5E3] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#EEEEEC] shrink-0">
          <div>
            <span className="inline-flex items-center rounded-md bg-[#0A0A0A] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white">
              {isHospital ? 'Hospital Pharmacy' : 'Retail Medical Store'}
            </span>
            <h2
              id="manage-store-title"
              className="mt-1.5 text-lg sm:text-xl font-semibold tracking-tight text-[#0A0A0A]"
            >
              {store.storeName}
            </h2>
            <p className="text-xs text-[#6B6B6A] mt-0.5 capitalize">
              {store.locality}, {store.city} • /{store.city}/{store.storeSlug}
            </p>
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

        {/* Tabs */}
        <div className="px-6 pt-3 pb-0 border-b border-[#EEEEEC] flex items-center gap-2 bg-[#FAFAFA] shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('settings');
              setError('');
              setSuccessMsg('');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'settings'
                ? 'border-[#0A0A0A] text-[#0A0A0A]'
                : 'border-transparent text-[#737373] hover:text-[#0A0A0A]'
            }`}
          >
            <Settings2 className="w-4 h-4" />
            <span>Template &amp; Settings</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('stock');
              setError('');
              setSuccessMsg('');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'stock'
                ? 'border-[#0A0A0A] text-[#0A0A0A]'
                : 'border-transparent text-[#737373] hover:text-[#0A0A0A]'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Weekly Medicine Stock ({stockItems.length})</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-800"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-800"
            >
              <Check className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {activeTab === 'settings' ? (
            <form onSubmit={handleSaveSettings} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#262626] mb-1.5">
                    Storefront Template
                  </label>
                  <select
                    value={templateId}
                    onChange={(e) => setTemplateId(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5E5E3] bg-white px-3.5 text-sm text-[#0A0A0A]"
                  >
                    {WEBSITE_TEMPLATES.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.name} ({tpl.badge})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#262626] mb-1.5">
                    Color Theme
                  </label>
                  <select
                    value={colorTheme}
                    onChange={(e) => setColorTheme(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5E5E3] bg-white px-3.5 text-sm text-[#0A0A0A]"
                  >
                    {COLOR_THEMES.map((th) => (
                      <option key={th.id} value={th.id}>
                        {th.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E5E3] bg-[#FAFAFA] p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#0A0A0A]">
                      Public Storefront Status
                    </p>
                    <p className="text-xs text-[#737373]">
                      Pause to temporarily return 404 on up.rxassure.store
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0A0A0A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="w-4 h-4 accent-[#0A0A0A]"
                    />
                    <span>{isActive ? 'Active' : 'Paused'}</span>
                  </label>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E5E3] bg-[#FAFAFA] p-4 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#262626] mb-1.5">
                    Permanent URL Slug
                  </label>
                  <input
                    type="text"
                    value={storeSlug}
                    disabled={store.slugLocked !== false && !forceUnlockSlug}
                    onChange={(e) => setStoreSlug(slugify(e.target.value))}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5E5E3] bg-white disabled:bg-[#F3F3F2] disabled:text-[#737373] px-3.5 text-sm text-[#0A0A0A]"
                  />
                </div>
                {store.slugLocked !== false && (
                  <label className="inline-flex items-center gap-2 text-xs text-[#525252] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={forceUnlockSlug}
                      onChange={(e) => setForceUnlockSlug(e.target.checked)}
                      className="w-4 h-4 accent-[#0A0A0A]"
                    />
                    <span>
                      Unlock slug override (only check if physical counter QR standees will be reprinted)
                    </span>
                  </label>
                )}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-4 rounded-xl border border-[#E5E5E3] bg-white text-sm font-medium text-[#0A0A0A] hover:bg-[#F5F5F4]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#0A0A0A] text-white text-sm font-medium hover:bg-[#1F1F1F] disabled:opacity-70"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save Store Settings</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSaveStock} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E5E3] bg-[#FAFAFA] px-4 py-3 text-xs text-[#525252]">
                <span>
                  {isHospital
                    ? 'Hospital Mode: Exposes Brand, Generic/Salt, Manufacturer, PTR, and PTC publicly.'
                    : 'Retail Mode: Exposes Availability Status and optional MRP publicly (PTR/PTC strictly omitted).'}
                </span>
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg bg-[#0A0A0A] text-white font-medium hover:bg-[#1F1F1F]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Medicine</span>
                </button>
              </div>

              {loadingStock ? (
                <div className="py-10 flex items-center justify-center gap-2 text-sm text-[#737373]">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading medicine stock...</span>
                </div>
              ) : stockItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#DCDCD9] p-8 text-center text-sm text-[#737373]">
                  No medicines listed yet. Click <strong>Add Medicine</strong> to begin weekly stock disclosure.
                </div>
              ) : (
                <div className="space-y-3">
                  {stockItems.map((row, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[#E5E5E3] bg-white p-3.5 space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input
                          type="text"
                          required
                          placeholder="Brand Name *"
                          value={row.brandName}
                          onChange={(e) =>
                            handleUpdateStockRow(idx, 'brandName', e.target.value)
                          }
                          className="min-h-[40px] rounded-lg border border-[#E5E5E3] px-3 text-xs sm:text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Generic / Salt Name"
                          value={row.genericName}
                          onChange={(e) =>
                            handleUpdateStockRow(idx, 'genericName', e.target.value)
                          }
                          className="min-h-[40px] rounded-lg border border-[#E5E5E3] px-3 text-xs sm:text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Manufacturer"
                          value={row.manufacturer}
                          onChange={(e) =>
                            handleUpdateStockRow(idx, 'manufacturer', e.target.value)
                          }
                          className="min-h-[40px] rounded-lg border border-[#E5E5E3] px-3 text-xs sm:text-sm"
                        />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 items-center">
                        <input
                          type="text"
                          placeholder="Pack Size"
                          value={row.packSize}
                          onChange={(e) =>
                            handleUpdateStockRow(idx, 'packSize', e.target.value)
                          }
                          className="min-h-[40px] rounded-lg border border-[#E5E5E3] px-3 text-xs"
                        />
                        <select
                          value={row.availability}
                          onChange={(e) =>
                            handleUpdateStockRow(idx, 'availability', e.target.value)
                          }
                          className="min-h-[40px] rounded-lg border border-[#E5E5E3] px-2.5 text-xs bg-white"
                        >
                          <option value="In Stock">In Stock</option>
                          <option value="Limited Stock">Limited Stock</option>
                          <option value="Out of Stock">Out of Stock</option>
                        </select>

                        {isHospital ? (
                          <>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="PTR (₹)"
                              value={row.ptr}
                              onChange={(e) =>
                                handleUpdateStockRow(idx, 'ptr', e.target.value)
                              }
                              className="min-h-[40px] rounded-lg border border-[#E5E5E3] px-3 text-xs"
                            />
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="PTC (₹)"
                              value={row.ptc}
                              onChange={(e) =>
                                handleUpdateStockRow(idx, 'ptc', e.target.value)
                              }
                              className="min-h-[40px] rounded-lg border border-[#E5E5E3] px-3 text-xs"
                            />
                          </>
                        ) : (
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="MRP (₹ optional)"
                            value={row.mrp}
                            onChange={(e) =>
                              handleUpdateStockRow(idx, 'mrp', e.target.value)
                            }
                            className="min-h-[40px] rounded-lg border border-[#E5E5E3] px-3 text-xs col-span-1 sm:col-span-2"
                          />
                        )}

                        <div className="flex items-center justify-end gap-2">
                          <label className="inline-flex items-center gap-1.5 text-xs text-[#525252] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={row.isGeneric}
                              onChange={(e) =>
                                handleUpdateStockRow(idx, 'isGeneric', e.target.checked)
                              }
                              className="w-3.5 h-3.5 accent-[#0A0A0A]"
                            />
                            <span>Generic</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => handleRemoveRow(idx)}
                            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E5E5E3] text-[#737373] hover:text-rose-700 hover:bg-rose-50"
                            aria-label="Remove medicine"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-4 rounded-xl border border-[#E5E5E3] bg-white text-sm font-medium text-[#0A0A0A] hover:bg-[#F5F5F4]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving || loadingStock}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#0A0A0A] text-white text-sm font-medium hover:bg-[#1F1F1F] disabled:opacity-70"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save Weekly Stock</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
