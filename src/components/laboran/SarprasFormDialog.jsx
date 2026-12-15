import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Loader2 } from 'lucide-react';
import {
  DEFAULT_ROOM_CATEGORIES,
  STATUS_OPTIONS,
  getStatusMeta,
} from '../../constants/sarprasConstants';

const SarprasFormDialog = ({
  isOpen,
  mode = 'add', // 'add' | 'edit'
  initialData = null,
  categories = DEFAULT_ROOM_CATEGORIES,
  existingRooms = [],
  onClose,
  onSubmit,
  isSubmitting = false,
}) => {
  const defaultCategory = categories[0] || 'Ruang kelas';

  const [formData, setFormData] = useState(() => {
    if (mode === 'edit' && initialData) {
      return {
        code: initialData.code || '',
        name: initialData.name || '',
        category: initialData.category || defaultCategory,
        facilities: initialData.facilities || '',
        building: initialData.building || 'Gedung Utama',
        floor: initialData.floor ?? '',
        capacity: initialData.capacity ?? '',
        status: initialData.status || 'tersedia',
      };
    }
    return {
      code: '',
      name: '',
      category: defaultCategory,
      facilities: '',
      building: 'Gedung Utama',
      floor: '',
      capacity: '',
      status: 'tersedia',
    };
  });

  const [errors, setErrors] = useState({});
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);

  const categoryRef = useRef(null);
  const statusRef = useRef(null);
  const dialogRef = useRef(null);
  const firstInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        firstInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (categoryRef.current && !categoryRef.current.contains(e.target)) {
        setIsCategoryOpen(false);
      }
      if (statusRef.current && !statusRef.current.contains(e.target)) {
        setIsStatusOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isCategoryOpen) {
          setIsCategoryOpen(false);
        } else if (isStatusOpen) {
          setIsStatusOpen(false);
        } else {
          onClose();
        }
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isCategoryOpen, isStatusOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    const trimmedCode = (formData.code || '').trim();

    if (!trimmedCode) {
      newErrors.code = 'Kode ruang wajib diisi.';
    } else {
      const duplicate = existingRooms.some(
        (r) =>
          (mode !== 'edit' || r.id !== initialData?.id) &&
          (r.code || '').trim().toLowerCase() === trimmedCode.toLowerCase()
      );
      if (duplicate) {
        newErrors.code = `Kode ruang "${trimmedCode}" sudah digunakan. Gunakan kode lain.`;
      }
    }

    if (!formData.name || !formData.name.trim()) {
      newErrors.name = 'Nama ruang wajib diisi.';
    }

    if (!formData.category) {
      newErrors.category = 'Kategori wajib dipilih.';
    }

    if (!formData.building || !formData.building.trim()) {
      newErrors.building = 'Gedung wajib diisi.';
    }

    const floorNum = Number(formData.floor);
    if (
      formData.floor === '' ||
      Number.isNaN(floorNum) ||
      floorNum <= 0 ||
      !Number.isInteger(floorNum)
    ) {
      newErrors.floor = 'Lantai harus berupa angka lebih dari 0.';
    }

    const capNum = Number(formData.capacity);
    if (
      formData.capacity === '' ||
      Number.isNaN(capNum) ||
      capNum <= 0 ||
      !Number.isInteger(capNum)
    ) {
      newErrors.capacity = 'Kapasitas harus berupa angka lebih dari 0.';
    }

    if (!formData.status) {
      newErrors.status = 'Status ruang wajib dipilih.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(formData, setErrors);
  };

  const currentStatusObj = getStatusMeta(formData.status);

  const categoryChoices =
    formData.category && !categories.includes(formData.category)
      ? [formData.category, ...categories]
      : categories;

  const dialogContent = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A2352]/60 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sarpras-dialog-title"
    >
      <div
        ref={dialogRef}
        className="w-full max-w-[500px] max-h-[92vh] overflow-y-auto bg-white rounded-[16px] p-6 sm:p-7 shadow-2xl relative animate-scale-up text-ink"
      >
        <h2
          id="sarpras-dialog-title"
          className="text-[22px] font-bold text-navy mb-5"
        >
          {mode === 'edit' ? 'Ubah data' : 'Tambah data'}
        </h2>

        {errors.general && (
          <div className="mb-4 p-3 bg-danger/10 border border-danger/30 rounded-[10px] text-danger text-[13px] font-semibold">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Kode ruang */}
          <div>
            <label
              htmlFor="code"
              className="block text-[13px] font-semibold text-ink mb-1.5"
            >
              Kode ruang
            </label>
            <input
              id="code"
              ref={firstInputRef}
              name="code"
              type="text"
              value={formData.code}
              onChange={handleChange}
              placeholder={mode === 'edit' ? '' : 'Contoh: GU 701'}
              className={`w-full h-[44px] px-3.5 bg-white border rounded-[10px] text-[14px] text-ink transition-shadow focus:outline-none focus:border-royal-blue focus:ring-[3px] focus:ring-focus-ring ${
                errors.code ? 'border-danger' : 'border-line'
              }`}
            />
            {errors.code && (
              <p className="text-danger text-[12px] mt-1 font-medium">
                {errors.code}
              </p>
            )}
          </div>

          {/* 2. Nama ruang */}
          <div>
            <label
              htmlFor="name"
              className="block text-[13px] font-semibold text-ink mb-1.5"
            >
              Nama ruang
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder={mode === 'edit' ? '' : 'Contoh: Ruang GU 701'}
              className={`w-full h-[44px] px-3.5 bg-white border rounded-[10px] text-[14px] text-ink transition-shadow focus:outline-none focus:border-royal-blue focus:ring-[3px] focus:ring-focus-ring ${
                errors.name ? 'border-danger' : 'border-line'
              }`}
            />
            {errors.name && (
              <p className="text-danger text-[12px] mt-1 font-medium">
                {errors.name}
              </p>
            )}
          </div>

          {/* 3. Kategori (Dinamis dari Kelola Kategori Ruang) */}
          <div className="relative" ref={categoryRef}>
            <label className="block text-[13px] font-semibold text-ink mb-1.5">
              Kategori
            </label>
            <button
              type="button"
              onClick={() => {
                setIsCategoryOpen((prev) => !prev);
                setIsStatusOpen(false);
              }}
              className={`w-full h-[44px] px-3.5 bg-white border rounded-[10px] text-[14px] text-ink flex items-center justify-between text-left transition-shadow focus:outline-none focus:border-royal-blue focus:ring-[3px] focus:ring-focus-ring cursor-pointer ${
                errors.category ? 'border-danger' : 'border-line'
              }`}
            >
              <span className="font-normal">{formData.category}</span>
              <ChevronDown
                size={16}
                className={`text-slate transition-transform duration-200 ${
                  isCategoryOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {errors.category && (
              <p className="text-danger text-[12px] mt-1 font-medium">
                {errors.category}
              </p>
            )}

            {isCategoryOpen && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-white border border-line rounded-[10px] shadow-lg py-1 max-h-56 overflow-y-auto animate-fade-in">
                {categoryChoices.map((cat) => {
                  const isSelected = formData.category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, category: cat }));
                        setIsCategoryOpen(false);
                        if (errors.category) {
                          setErrors((prev) => ({ ...prev, category: '' }));
                        }
                      }}
                      className={`w-full px-3.5 py-2.5 text-left text-[13px] transition-colors flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-tint text-royal-blue font-semibold border-l-4 border-royal-blue'
                          : 'text-ink font-normal hover:bg-slate/5'
                      }`}
                    >
                      <span>{cat}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4. Fasilitas */}
          <div>
            <label
              htmlFor="facilities"
              className="block text-[13px] font-semibold text-ink mb-1.5"
            >
              Fasilitas
            </label>
            <input
              id="facilities"
              name="facilities"
              type="text"
              value={formData.facilities}
              onChange={handleChange}
              placeholder={
                mode === 'edit' ? '' : 'Contoh: 30 PC, Proyektor, AC, Papan tulis'
              }
              className="w-full h-[44px] px-3.5 bg-white border border-line rounded-[10px] text-[14px] text-ink transition-shadow focus:outline-none focus:border-royal-blue focus:ring-[3px] focus:ring-focus-ring"
            />
          </div>

          {/* 5. Gedung & Lantai (2 Kolom terpisah) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="building"
                className="block text-[13px] font-semibold text-ink mb-1.5"
              >
                Gedung
              </label>
              <input
                id="building"
                name="building"
                type="text"
                value={formData.building}
                onChange={handleChange}
                placeholder={mode === 'edit' ? '' : 'Contoh: Gedung Utama'}
                className={`w-full h-[44px] px-3.5 bg-white border rounded-[10px] text-[14px] text-ink transition-shadow focus:outline-none focus:border-royal-blue focus:ring-[3px] focus:ring-focus-ring ${
                  errors.building ? 'border-danger' : 'border-line'
                }`}
              />
              {errors.building && (
                <p className="text-danger text-[12px] mt-1 font-medium">
                  {errors.building}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="floor"
                className="block text-[13px] font-semibold text-ink mb-1.5"
              >
                Lantai
              </label>
              <input
                id="floor"
                name="floor"
                type="number"
                min="1"
                step="1"
                value={formData.floor}
                onChange={handleChange}
                placeholder={mode === 'edit' ? '' : 'Contoh: 7'}
                className={`w-full h-[44px] px-3.5 bg-white border rounded-[10px] text-[14px] text-ink transition-shadow focus:outline-none focus:border-royal-blue focus:ring-[3px] focus:ring-focus-ring ${
                  errors.floor ? 'border-danger' : 'border-line'
                }`}
              />
              {errors.floor && (
                <p className="text-danger text-[12px] mt-1 font-medium">
                  {errors.floor}
                </p>
              )}
            </div>
          </div>

          {/* 6. Kapasitas */}
          <div>
            <label
              htmlFor="capacity"
              className="block text-[13px] font-semibold text-ink mb-1.5"
            >
              Kapasitas
            </label>
            <input
              id="capacity"
              name="capacity"
              type="number"
              min="1"
              step="1"
              value={formData.capacity}
              onChange={handleChange}
              placeholder={mode === 'edit' ? '' : 'Contoh: 40'}
              className={`w-full h-[44px] px-3.5 bg-white border rounded-[10px] text-[14px] text-ink transition-shadow focus:outline-none focus:border-royal-blue focus:ring-[3px] focus:ring-focus-ring ${
                errors.capacity ? 'border-danger' : 'border-line'
              }`}
            />
            {errors.capacity && (
              <p className="text-danger text-[12px] mt-1 font-medium">
                {errors.capacity}
              </p>
            )}
          </div>

          {/* 7. Status (4 pilihan) */}
          <div className="relative" ref={statusRef}>
            <label className="block text-[13px] font-semibold text-ink mb-1.5">
              Status
            </label>
            <button
              type="button"
              onClick={() => {
                setIsStatusOpen((prev) => !prev);
                setIsCategoryOpen(false);
              }}
              className={`w-full h-[44px] px-3.5 bg-white border rounded-[10px] text-[14px] text-ink flex items-center justify-between text-left transition-shadow focus:outline-none focus:border-royal-blue focus:ring-[3px] focus:ring-focus-ring cursor-pointer ${
                errors.status ? 'border-danger' : 'border-line'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: currentStatusObj.dotColor }}
                />
                <span className="font-normal">{currentStatusObj.label}</span>
              </div>
              <ChevronDown
                size={16}
                className={`text-slate transition-transform duration-200 ${
                  isStatusOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {errors.status && (
              <p className="text-danger text-[12px] mt-1 font-medium">
                {errors.status}
              </p>
            )}

            {isStatusOpen && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-white border border-line rounded-[10px] shadow-lg py-1 animate-fade-in overflow-hidden">
                {STATUS_OPTIONS.map((st) => {
                  const isSelected = formData.status === st.value;
                  return (
                    <button
                      key={st.value}
                      type="button"
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, status: st.value }));
                        setIsStatusOpen(false);
                        if (errors.status) {
                          setErrors((prev) => ({ ...prev, status: '' }));
                        }
                      }}
                      className={`w-full px-3.5 py-2.5 text-left text-[13px] transition-colors flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-tint text-royal-blue font-semibold border-l-4 border-royal-blue'
                          : 'text-ink font-normal hover:bg-slate/5'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: st.dotColor }}
                        />
                        <span>{st.label}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-[44px] px-6 border border-line rounded-[10px] text-ink font-semibold text-[14px] hover:bg-slate/5 transition-colors focus:outline-none focus:ring-2 focus:ring-royal-blue cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-[44px] px-6 bg-amber hover:bg-[#FFBA3D] text-amber-ink font-bold text-[14px] rounded-[10px] transition-colors flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-amber cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              <span>Simpan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(dialogContent, document.body)
    : dialogContent;
};

export default SarprasFormDialog;
