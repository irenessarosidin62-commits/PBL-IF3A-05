import React from 'react';
import { UsersRound, ClipboardCheck, ShieldCheck } from 'lucide-react';

const InformationSection = () => {
  return (
    <div className="flex w-full flex-col">
      <h2 className="mb-8 text-[32px] font-extrabold leading-[1.15] tracking-[-0.025em] text-white sm:text-[40px] min-[960px]:text-[44px]">
        Sistem Perencanaan<br />Proses Belajar Mengajar<br />Terpadu
      </h2>

      <div className="flex flex-col gap-4">
        {/* Top 2 Cards Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Card 1: 7 Peran */}
          <div className="flex flex-col rounded-[16px] border border-white/10 bg-[#203A68] p-6">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-amber/15 text-amber">
              <UsersRound size={20} strokeWidth={2} />
            </div>
            <h3 className="mb-2 text-[16px] font-bold leading-snug text-white">7 Peran Terintegrasi</h3>
            <p className="text-[13px] leading-relaxed text-[#D1D9E8]">
              Admin, Tata Usaha, Kepala Program Studi, Laboran, Sekretaris Jurusan, Kepala Jurusan, Dosen
            </p>
          </div>

          {/* Card 2: Rekap */}
          <div className="flex flex-col rounded-[16px] border border-white/10 bg-[#203A68] p-6">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-amber/15 text-amber">
              <ClipboardCheck size={20} strokeWidth={2} />
            </div>
            <h3 className="mb-2 text-[16px] font-bold leading-snug text-white">Rekap Kompetensi</h3>
            <p className="text-[13px] leading-relaxed text-[#D1D9E8]">
              Skala 0–8 per dosen, terverifikasi
            </p>
          </div>
        </div>

        {/* Card 3: Semester Status */}
        <div className="flex w-full flex-col justify-between rounded-[16px] border border-white/10 bg-[#203A68] p-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <span className="text-[14px] font-semibold text-[#D1D9E8]">
              Status semester berjalan
            </span>
            <span className="rounded-full bg-[#DDF5E6] px-4 py-1.5 text-[12px] font-bold text-[#0E5A2B]">
              Aktif &amp; Berjalan
            </span>
          </div>

          <div>
            <h3 className="mb-4 text-[24px] font-bold leading-tight tracking-tight text-white sm:text-[28px]">
              TA 2026/2027 Ganjil
            </h3>

            <div className="flex items-center gap-2 border-t border-white/10 pt-4">
              <ShieldCheck size={18} fill="#FFB020" className="shrink-0 text-[#0E2857]" />
              <span className="text-[13px] text-[#D1D9E8]">
                Pangkalan data terenkripsi SSL Polibatam
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InformationSection;
