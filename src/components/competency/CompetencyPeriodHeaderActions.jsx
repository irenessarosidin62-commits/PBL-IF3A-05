import React from 'react';
import { History, Loader2 } from 'lucide-react';

/**
 * Header kanan Formulir Kompetensi Laboran & Dosen:
 * menampilkan periode aktif sebagai teks dan tombol salin periode sejenis sebelumnya.
 */
const CompetencyPeriodHeaderActions = ({
  academicYear,
  semester,
  previousPeriodInfo,
  isReadOnly = false,
  isCopyingPrevious = false,
  onUsePrevious,
}) => {
  const semesterLower = semester === 'Genap' ? 'genap' : 'ganjil';
  const hasPreviousData = Boolean(previousPeriodInfo?.hasData);
  const buttonDisabled = isReadOnly || isCopyingPrevious || !hasPreviousData;

  return (
    <div className="flex flex-col items-start lg:items-end gap-1.5">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="h-[42px] px-3.5 bg-white border border-line rounded-[10px] inline-flex items-center gap-2 text-[13px] text-ink shadow-2xs">
          <span className="text-slate font-medium">Periode aktif:</span>
          <span className="font-bold text-navy">
            {academicYear} • {semester}
          </span>
        </div>

        <button
          type="button"
          onClick={onUsePrevious}
          disabled={buttonDisabled}
          className={`h-[42px] px-4 rounded-[10px] font-bold text-[13px] inline-flex items-center gap-2 transition-all focus:outline-none focus:ring-2 ${
            buttonDisabled
              ? 'bg-disabled-bg border border-line text-slate/60 cursor-not-allowed'
              : 'bg-amber hover:bg-[#FFBA3D] text-amber-ink shadow-xs cursor-pointer active:scale-[0.98] focus:ring-amber'
          }`}
        >
          {isCopyingPrevious ? (
            <Loader2 size={15} className="animate-spin shrink-0" />
          ) : (
            <History size={15} strokeWidth={2.2} className="shrink-0" />
          )}
          <span>Gunakan data semester {semesterLower} sebelumnya</span>
        </button>
      </div>

      {!hasPreviousData && (
        <p className="text-[11.5px] text-slate font-medium">
          Belum ada data semester {semesterLower} sebelumnya yang dapat disalin.
        </p>
      )}
    </div>
  );
};

export default CompetencyPeriodHeaderActions;
