import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { getProdiByJurusan } from '../../constants/competencyConstants';

const TAHUN_AJARAN_OPTIONS = ['2026/2027', '2025/2026', '2024/2025'];
const SEMESTER_OPTIONS = ['Ganjil'];
const ALL_PRODI_LABEL = 'Semua Prodi';

const SekjurFilterBar = ({
  selectedTahun = '2026/2027',
  onTahunChange,
  selectedSemester = 'Ganjil',
  onSemesterChange,
  selectedProdi = 'D3 Teknik Informatika',
  onProdiChange,
  jurusan = 'Teknik Informatika',
  includeAllProdi = false,
  hideSemester = false,
  hideProdi = false
}) => {
  const prodiList = useMemo(() => {
    const officialList = getProdiByJurusan(jurusan);
    return includeAllProdi ? [ALL_PRODI_LABEL, ...officialList] : officialList;
  }, [jurusan, includeAllProdi]);

  const [openDropdown, setOpenDropdown] = useState(null);
  const filterRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
      }
    };

    if (openDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openDropdown]);

  return (
    <div
      className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3 font-sans"
      ref={filterRef}
    >
      {/* 1. Tahun Ajaran */}
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() =>
            setOpenDropdown(openDropdown === 'tahun' ? null : 'tahun')
          }
          className={`bg-white border rounded-[10px] px-3.5 py-1.5 flex items-center justify-between gap-3 min-w-[134px] text-left text-[13px] font-semibold text-ink focus:outline-none focus:ring-[3px] focus:ring-[#D6DFF8] transition-all cursor-pointer ${
            openDropdown === 'tahun'
              ? 'border-royal-blue ring-[3px] ring-[#D6DFF8]'
              : 'border-line hover:border-slate/40'
          }`}
          aria-expanded={openDropdown === 'tahun'}
          aria-haspopup="listbox"
          aria-label="Filter berdasarkan tahun ajaran"
        >
          <div className="text-left">
            <span className="text-[11px] font-bold text-[#1B4FD8] block text-left leading-tight">
              Tahun Ajaran
            </span>
            <span className="text-[13px] font-semibold text-ink block text-left leading-tight mt-0.5">
              {selectedTahun}
            </span>
          </div>
          {openDropdown === 'tahun' ? (
            <ChevronUp size={16} className="text-ink shrink-0 ml-1.5" />
          ) : (
            <ChevronDown size={16} className="text-slate shrink-0 ml-1.5" />
          )}
        </button>

        {openDropdown === 'tahun' && (
          <div
            className="absolute left-0 mt-1.5 w-full min-w-[140px] bg-white border border-line rounded-[12px] p-1.5 shadow-xl z-50 animate-fade-in space-y-1"
            role="listbox"
          >
            {TAHUN_AJARAN_OPTIONS.map((th) => {
              const isSelected = selectedTahun === th;
              return (
                <button
                  key={th}
                  type="button"
                  onClick={() => {
                    if (onTahunChange) onTahunChange(th);
                    setOpenDropdown(null);
                  }}
                  className={`w-full text-left px-3 py-2 text-[13px] rounded-[8px] transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-tint border border-royal-blue text-ink font-semibold'
                      : 'text-slate hover:text-ink hover:bg-slate/5 font-normal border border-transparent'
                  }`}
                  role="option"
                  aria-selected={isSelected}
                >
                  {th}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Semester */}
      {!hideSemester && (
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() =>
              setOpenDropdown(openDropdown === 'semester' ? null : 'semester')
            }
            className={`bg-white border rounded-[10px] px-3.5 py-1.5 flex items-center justify-between gap-3 min-w-[114px] text-left text-[13px] font-semibold text-ink focus:outline-none focus:ring-[3px] focus:ring-[#D6DFF8] transition-all cursor-pointer ${
              openDropdown === 'semester'
                ? 'border-royal-blue ring-[3px] ring-[#D6DFF8]'
                : 'border-line hover:border-slate/40'
            }`}
            aria-expanded={openDropdown === 'semester'}
            aria-haspopup="listbox"
            aria-label="Filter berdasarkan semester"
          >
            <div className="text-left">
              <span className="text-[11px] font-bold text-[#1B4FD8] block text-left leading-tight">
                Semester
              </span>
              <span className="text-[13px] font-semibold text-ink block text-left leading-tight mt-0.5">
                {selectedSemester}
              </span>
            </div>
            {openDropdown === 'semester' ? (
              <ChevronUp size={16} className="text-ink shrink-0 ml-1.5" />
            ) : (
              <ChevronDown size={16} className="text-slate shrink-0 ml-1.5" />
            )}
          </button>

          {openDropdown === 'semester' && (
            <div
              className="absolute left-0 mt-1.5 w-full min-w-[130px] bg-white border border-line rounded-[12px] p-1.5 shadow-xl z-50 animate-fade-in space-y-1"
              role="listbox"
            >
              {SEMESTER_OPTIONS.map((sem) => {
                const isSelected = selectedSemester === sem;
                return (
                  <button
                    key={sem}
                    type="button"
                    onClick={() => {
                      if (onSemesterChange) onSemesterChange(sem);
                      setOpenDropdown(null);
                    }}
                    className={`w-full text-left px-3 py-2 text-[13px] rounded-[8px] transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-tint border border-royal-blue text-ink font-semibold'
                        : 'text-slate hover:text-ink hover:bg-slate/5 font-normal border border-transparent'
                    }`}
                    role="option"
                    aria-selected={isSelected}
                  >
                    {sem}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. Prodi (konsisten dengan daftar Prodi bersama & desain dropdown SIAP-PBM) */}
      {!hideProdi && (
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() =>
              setOpenDropdown(openDropdown === 'prodi' ? null : 'prodi')
            }
            className={`bg-white border rounded-[10px] px-3.5 py-1.5 flex items-center justify-between gap-3 min-w-[220px] max-w-[310px] text-left text-[13px] font-semibold text-ink focus:outline-none focus:ring-[3px] focus:ring-[#D6DFF8] transition-all cursor-pointer ${
              openDropdown === 'prodi'
                ? 'border-royal-blue ring-[3px] ring-[#D6DFF8]'
                : 'border-line hover:border-slate/40'
            }`}
            aria-expanded={openDropdown === 'prodi'}
            aria-haspopup="listbox"
            aria-label="Filter berdasarkan program studi"
          >
            <div className="text-left min-w-0">
              <span className="text-[11px] font-bold text-[#1B4FD8] block text-left leading-tight">
                Prodi
              </span>
              <span className="text-[13px] font-semibold text-ink block text-left leading-tight mt-0.5 truncate">
                {selectedProdi}
              </span>
            </div>
            {openDropdown === 'prodi' ? (
              <ChevronUp size={16} className="text-ink shrink-0 ml-1" />
            ) : (
              <ChevronDown size={16} className="text-slate shrink-0 ml-1" />
            )}
          </button>

          {openDropdown === 'prodi' && (
            <div
              className="absolute right-0 mt-1.5 min-w-full w-max max-w-[340px] bg-white border border-line rounded-[12px] p-1.5 shadow-xl z-50 animate-fade-in space-y-1 max-h-64 overflow-y-auto"
              role="listbox"
            >
              {prodiList.map((prd) => {
                const isSelected = selectedProdi === prd;
                return (
                  <button
                    key={prd}
                    type="button"
                    onClick={() => {
                      if (onProdiChange) onProdiChange(prd);
                      setOpenDropdown(null);
                    }}
                    className={`w-full text-left px-3 py-2 text-[13px] rounded-[8px] transition-colors cursor-pointer whitespace-normal leading-snug ${
                      isSelected
                        ? 'bg-tint border border-royal-blue text-ink font-semibold'
                        : 'text-slate hover:text-ink hover:bg-slate/5 font-normal border border-transparent'
                    }`}
                    role="option"
                    aria-selected={isSelected}
                  >
                    {prd}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SekjurFilterBar;
