import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X, Check, Search, RotateCcw } from 'lucide-react';
import {
  getClassDisplayLabel,
  validateSlotAssignment
} from './distribusiBebanUtils';

const AssignDosenKelasDialog = ({
  isOpen,
  onClose,
  mode = 'slot', // 'slot' | 'koordinator'
  course,
  classKey,
  slotType, // 'teori' | 'praktik'
  lecturers = [],
  onSave
}) => {
  const isKoordMode = mode === 'koordinator';
  const initialAssigned = isKoordMode
    ? course?.koord || null
    : course?.classes?.[classKey]?.[slotType] || null;

  const [selectedCode, setSelectedCode] = useState(initialAssigned);
  const [koordinator, setKoordinator] = useState(course?.koord || '');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredLecturers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return lecturers;
    return lecturers.filter(
      (d) =>
        d.code.toLowerCase().includes(q) ||
        d.name.toLowerCase().includes(q)
    );
  }, [lecturers, query]);

  if (!isOpen || !course) return null;
  if (!isKoordMode && (!classKey || !slotType)) return null;

  const isTeori = slotType === 'teori';
  const slotLabel = isTeori ? 'Teori' : 'Praktikum';
  const slotSks = isTeori ? course.sksTeori : course.sksPraktikum;
  const classLabel = getClassDisplayLabel(classKey);
  const isEditingExisting = Boolean(initialAssigned);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isKoordMode) {
      onSave({
        mode: 'koordinator',
        courseId: course.id,
        koord: selectedCode || null
      });
      onClose();
      return;
    }

    const validation = validateSlotAssignment({
      course,
      classKey,
      slotType,
      lecturerCode: selectedCode
    });

    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    onSave({
      mode: 'slot',
      courseId: course.id,
      classKey,
      slotType,
      lecturerCode: validation.lecturerCode,
      koord: koordinator || null
    });
    onClose();
  };

  const titleText = isKoordMode
    ? `${isEditingExisting ? 'Ganti' : 'Tetapkan'} Dosen Koordinator`
    : `${isEditingExisting ? 'Ganti' : 'Pilih'} Dosen ${slotLabel} — ${classLabel}`;

  const dialogContent = (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-[#0A2352]/60 animate-backdrop-fade font-sans"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-slot-dialog-title"
    >
      <div className="my-auto bg-white rounded-[16px] border border-[#D8E0EE] shadow-2xl w-full max-w-lg overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div>
            <h3
              id="assign-slot-dialog-title"
              className="text-[17px] font-bold text-[#0A2352] leading-tight"
            >
              {titleText}
            </h3>
            <p className="text-[12.5px] text-[#51607A] mt-0.5">
              {course.code} • {course.name} ({course.prodi})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#51607A] hover:text-[#0A2352] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            aria-label="Tutup dialog"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            {error && (
              <div className="px-3.5 py-2.5 bg-[#FEE4E2] border border-[#FECACA] rounded-[10px] text-[12.5px] font-medium text-[#B42318]">
                {error}
              </div>
            )}

            {/* Context Banner */}
            {isKoordMode ? (
              <div className="p-3.5 bg-[#FFFBEB] border border-[#FDE68A] rounded-[10px] text-[12.5px] text-[#92400E] leading-relaxed">
                Penetapan Koordinator terpisah dari slot pengampu kelas. Koordinator tidak otomatis dianggap sebagai pengampu Teori atau Praktikum.
              </div>
            ) : (
              <>
                <div className="p-3.5 bg-[#F3F6FB] border border-[#E2E8F0] rounded-[10px] flex items-center justify-between gap-3">
                  <div>
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                        isTeori
                          ? 'bg-[#E8EEFC] text-[#1B4FD8]'
                          : 'bg-[#FEF3C7] text-[#92400E]'
                      }`}
                    >
                      Slot {slotLabel}
                    </span>
                    <p className="text-[12.5px] text-[#51607A] mt-1">
                      Maksimal <span className="font-bold text-[#0F1B33]">1 dosen</span> untuk slot ini.
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[11px] font-semibold text-[#51607A] block">
                      Bobot Slot
                    </span>
                    <span className="text-[15px] font-extrabold text-[#0A2352]">
                      {slotSks} SKS
                    </span>
                  </div>
                </div>

                {/* Optional Koordinator field inside slot modal */}
                <div>
                  <label
                    htmlFor="koordinator-select"
                    className="block text-[12.5px] font-bold text-[#0F1B33] mb-1.5"
                  >
                    Dosen Koordinator Mata Kuliah
                  </label>
                  <select
                    id="koordinator-select"
                    value={koordinator}
                    onChange={(e) => setKoordinator(e.target.value)}
                    className="w-full h-[40px] px-3.5 bg-white border border-[#CBD5E1] rounded-[9px] text-[13px] font-semibold text-[#0F1B33] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] cursor-pointer"
                  >
                    <option value="">Belum ditetapkan</option>
                    {lecturers.map((d) => (
                      <option key={d.code} value={d.code}>
                        {d.code} — {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {/* Single Lecturer Picker */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[12.5px] font-bold text-[#0F1B33]">
                  {isKoordMode
                    ? 'Pilih 1 Dosen Koordinator'
                    : `Pilih 1 Dosen Pengampu ${slotLabel}`}
                </label>
                {selectedCode && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCode(null);
                      setError('');
                    }}
                    className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#B42318] hover:underline cursor-pointer"
                  >
                    <RotateCcw size={12} />
                    <span>{isKoordMode ? 'Belum ditetapkan' : 'Kosongkan slot'}</span>
                  </button>
                )}
              </div>

              <div className="relative mb-2.5">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari kode atau nama dosen..."
                  className="w-full h-[38px] pl-9 pr-3 border border-[#CBD5E1] rounded-[9px] text-[13px] text-[#0F1B33] placeholder-[#94A3B8] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8]"
                />
              </div>

              <div
                className="max-h-56 overflow-y-auto border border-[#E2E8F0] rounded-[10px] divide-y divide-[#E2E8F0]"
                role="radiogroup"
                aria-label={titleText}
              >
                {filteredLecturers.map((d) => {
                  const isSelected = selectedCode === d.code;
                  const isCurrentKoord = isKoordMode
                    ? isSelected
                    : d.code === koordinator;

                  return (
                    <button
                      key={d.code}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => {
                        setSelectedCode(d.code);
                        setError('');
                      }}
                      className={`w-full px-3.5 py-2.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#F0F5FF]' : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`px-2 py-0.5 rounded-[6px] text-[11.5px] font-bold shrink-0 ${
                            isCurrentKoord
                              ? 'bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E]'
                              : 'bg-[#EEF4FF] border border-[#C7D7FE] text-[#1E3A8A]'
                          }`}
                        >
                          {d.code}
                        </span>
                        <span className="text-[13px] font-medium text-[#0F1B33] truncate">
                          {d.name}
                        </span>
                        {!isKoordMode && d.code === koordinator && (
                          <span className="text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] shrink-0">
                            Koord.
                          </span>
                        )}
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'border-[#0A2352] bg-[#0A2352]'
                            : 'border-[#CBD5E1] bg-white'
                        }`}
                      >
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-white" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#D8E0EE] text-[#51607A] hover:bg-white hover:text-[#0F1B33] font-semibold text-[13px] rounded-[9px] transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13px] rounded-[9px] shadow-xs transition-colors cursor-pointer"
            >
              <Check size={15} strokeWidth={2.5} />
              Simpan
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

export default AssignDosenKelasDialog;
