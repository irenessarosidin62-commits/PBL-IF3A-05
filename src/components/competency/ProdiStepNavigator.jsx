import React from 'react';

const COLOR_STYLES = {
  white: 'bg-white border-line text-slate hover:bg-slate/5',
  red: 'bg-[#FEE4E2] border-[#B42318]/40 text-[#B42318] hover:bg-[#FECACA]/70',
  yellow: 'bg-[#FEF3C7] border-[#D97706]/40 text-[#B45309] hover:bg-[#FDE68A]/70',
  green: 'bg-success-bg border-success-text/35 text-success-text hover:bg-[#BBF7D0]/70',
};

const LABEL_MAP = {
  white: 'Awal (belum diisi)',
  red: 'Ada mata kuliah kosong',
  yellow: 'Tidak ada yang kosong (ada Dilewati)',
  green: 'Semua mata kuliah Terisi',
};

/**
 * Header stepper program studi dengan tombol nomor berwarna (putih/merah/kuning/hijau)
 * serta border tebal navy untuk prodi yang sedang dibuka.
 */
const ProdiStepNavigator = ({
  safeStepIndex,
  prodiList,
  activeProdi,
  activeProdiSummary,
  prodiSummaries,
  onSelectStep,
}) => {
  return (
    <div className="bg-white border border-line rounded-[14px] p-4 sm:p-5 mb-4 shadow-2xs">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-tint text-royal-blue text-[12px] font-bold">
              Program studi {safeStepIndex + 1} dari {prodiList.length}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-bg text-success-text text-[12px] font-semibold">
              {activeProdiSummary.filled} Terisi
            </span>
            {activeProdiSummary.skipped > 0 && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[12px] font-semibold">
                {activeProdiSummary.skipped} Dilewati
              </span>
            )}
            <span className="text-[12px] text-slate font-medium">
              ({activeProdiSummary.empty} kosong dari {activeProdiSummary.total} mata kuliah)
            </span>
          </div>
          <h3 className="text-[19px] sm:text-[21px] font-bold text-navy leading-snug">
            {activeProdi}
          </h3>
        </div>

        {/* Mini Step Progress Pills */}
        <div
          className="flex flex-wrap items-center gap-1.5"
          aria-label="Navigasi langkah program studi"
        >
          {prodiSummaries.map((item, idx) => {
            const isCurrent = idx === safeStepIndex;
            const statusStyle = COLOR_STYLES[item.color] || COLOR_STYLES.white;
            const activeRing = isCurrent
              ? 'border-2 border-[#0A2352] ring-2 ring-[#0A2352]/25 font-extrabold'
              : 'border font-bold';

            return (
              <button
                key={item.name}
                type="button"
                onClick={() => onSelectStep(idx)}
                title={`${idx + 1}. ${item.name} — ${LABEL_MAP[item.color] || ''}`}
                className={`h-8 min-w-[32px] px-2 rounded-[8px] text-[12px] transition-colors cursor-pointer ${statusStyle} ${activeRing}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProdiStepNavigator;
