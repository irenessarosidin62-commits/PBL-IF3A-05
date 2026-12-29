import React from 'react';

const GapSummaryCards = ({ jurusan = 'Teknik Informatika' }) => {
  if (jurusan !== 'Teknik Informatika') {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* 3 Horizontal Summary Cards: Ringkasan Kebutuhan Sumber Daya */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        {/* Card A: Dosen */}
        <div className="bg-white rounded-[16px] border border-[#D8E0EE] p-5 sm:p-6 shadow-[0_2px_12px_rgba(10,35,82,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-5">
            <h4 className="text-[17px] font-bold text-[#0A2352]">
              Dosen
            </h4>
            <span className="bg-[#FEE2E2] text-[#DC2626] text-xs font-bold px-3 py-1 rounded-full">
              Kurang 2
            </span>
          </div>

          <div className="space-y-4">
            {/* Row Kebutuhan */}
            <div>
              <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                <span className="text-gray-500">Kebutuhan</span>
                <span className="font-bold text-[#0A2352]">8</span>
              </div>
              <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0A2352] rounded-full transition-all duration-500"
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            {/* Row Tersedia (Kompeten) */}
            <div>
              <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                <span className="text-gray-500">Tersedia (Kompeten)</span>
                <span className="font-bold text-[#0A2352]">6</span>
              </div>
              <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#FFB020] rounded-full transition-all duration-500"
                  style={{ width: '75%' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card B: Ruang Kelas */}
        <div className="bg-white rounded-[16px] border border-[#D8E0EE] p-5 sm:p-6 shadow-[0_2px_12px_rgba(10,35,82,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-5">
            <h4 className="text-[17px] font-bold text-[#0A2352]">
              Ruang Kelas
            </h4>
            <span className="bg-[#DCFCE7] text-[#15803D] text-xs font-bold px-3 py-1 rounded-full">
              Cukup
            </span>
          </div>

          <div className="space-y-4">
            {/* Row Kebutuhan */}
            <div>
              <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                <span className="text-gray-500">Kebutuhan</span>
                <span className="font-bold text-[#0A2352]">6</span>
              </div>
              <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#FFB020] rounded-full transition-all duration-500"
                  style={{ width: '75%' }}
                />
              </div>
            </div>

            {/* Row Tersedia */}
            <div>
              <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                <span className="text-gray-500">Tersedia</span>
                <span className="font-bold text-[#0A2352]">8</span>
              </div>
              <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0A2352] rounded-full transition-all duration-500"
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card C: Laboratorium */}
        <div className="bg-white rounded-[16px] border border-[#D8E0EE] p-5 sm:p-6 shadow-[0_2px_12px_rgba(10,35,82,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-5">
            <h4 className="text-[17px] font-bold text-[#0A2352]">
              Laboratorium
            </h4>
            <span className="bg-[#DCFCE7] text-[#15803D] text-xs font-bold px-3 py-1 rounded-full">
              Cukup
            </span>
          </div>

          <div className="space-y-4">
            {/* Row Kebutuhan */}
            <div>
              <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                <span className="text-gray-500">Kebutuhan</span>
                <span className="font-bold text-[#0A2352]">4</span>
              </div>
              <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#FFB020] rounded-full transition-all duration-500"
                  style={{ width: '50%' }}
                />
              </div>
            </div>

            {/* Row Tersedia */}
            <div>
              <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                <span className="text-gray-500">Tersedia</span>
                <span className="font-bold text-[#0A2352]">8</span>
              </div>
              <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0A2352] rounded-full transition-all duration-500"
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GapSummaryCards;

