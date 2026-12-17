import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  KAJUR_DECISION_UPDATED_EVENT,
  KAJUR_LECTURER_NAMES,
  loadDevelopmentRecommendations
} from './gapCourseUtils';

const RekomendasiPengembanganCard = ({ onNotify }) => {
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState(() =>
    loadDevelopmentRecommendations()
  );

  useEffect(() => {
    const refresh = () => {
      setRecommendations(loadDevelopmentRecommendations());
    };
    window.addEventListener('storage', refresh);
    window.addEventListener(KAJUR_DECISION_UPDATED_EVENT, refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener(KAJUR_DECISION_UPDATED_EVENT, refresh);
    };
  }, []);

  const handleExportDevExcel = () => {
    try {
      if (recommendations.length === 0) {
        if (onNotify) {
          onNotify('Belum ada data Rekomendasi Pengembangan untuk diekspor.', true);
        }
        return;
      }

      const rows = recommendations.map((item, idx) => ({
        'No.': idx + 1,
        'Kode MK': item.code,
        'Mata Kuliah': item.mataKuliah,
        'Semester': item.semester,
        'SKS': item.sks,
        'Status Analisis Gap': item.statusAnalisis,
        'Ditugaskan Sekjur': (item.ditugaskanSekjur || []).join(', ') || '-',
        'Jenis Rekomendasi': item.jenisRekomendasi,
        'Keterangan Rekomendasi': item.keteranganRekomendasi,
        'Status Tindak Lanjut': item.statusTindakLanjut || 'Tercatat di Sistem'
      }));

      const ws = XLSX.utils.json_to_sheet(rows);
      ws['!cols'] = [
        { wch: 6 },
        { wch: 11 },
        { wch: 32 },
        { wch: 10 },
        { wch: 8 },
        { wch: 18 },
        { wch: 22 },
        { wch: 30 },
        { wch: 42 },
        { wch: 24 }
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Rekomendasi Pengembangan');
      XLSX.writeFile(wb, 'Rekomendasi_Pengembangan_SDM.xlsx');

      if (onNotify) {
        onNotify('Daftar Rekomendasi Pengembangan berhasil diekspor ke Excel.');
      }
    } catch {
      if (onNotify) {
        onNotify('Gagal mengekspor Rekomendasi Pengembangan ke Excel.', true);
      }
    }
  };

  return (
    <div className="bg-white rounded-[16px] border border-[#D8E0EE] p-5 sm:p-6 shadow-[0_2px_12px_rgba(10,35,82,0.03)] mt-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-[16px] sm:text-[17px] font-bold text-[#0A2352]">
              Rekomendasi Pengembangan SDM &amp; Kompetensi
            </h3>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] text-[11.5px] font-bold">
              <Sparkles className="w-3 h-3" />
              {recommendations.length} Tercatat
            </span>
          </div>
          <p className="text-[12.5px] text-[#51607A] mt-1">
            Hasil keputusan Kajur dari halaman Analisis Gap yang masuk daftar pelatihan dosen, perekrutan dosen, atau pengembangan kompetensi (tindak lanjut di luar aplikasi).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {recommendations.length > 0 && (
            <button
              type="button"
              onClick={handleExportDevExcel}
              className="inline-flex items-center gap-1.5 h-[38px] px-4 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[12.5px] rounded-[8px] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Ekspor Pengembangan
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('/kajur/analisis-gap')}
            className="inline-flex items-center gap-1.5 h-[38px] px-4 bg-white border border-[#CBD5E1] hover:border-[#0A2352] text-[#0A2352] font-semibold text-[12.5px] rounded-[8px] transition-colors cursor-pointer"
          >
            <span>Tinjau di Analisis Gap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {recommendations.length === 0 ? (
        <div className="bg-[#F8FAFC] border border-dashed border-[#CBD5E1] rounded-[12px] p-6 text-center">
          <p className="text-[13.5px] font-semibold text-[#0F1B33]">
            Belum ada usulan yang dimasukkan ke Rekomendasi Pengembangan.
          </p>
          <p className="text-[12.5px] text-[#64748B] mt-1">
            Buka menu <span className="font-semibold text-[#0A2352]">Analisis Gap</span>, klik{' '}
            <span className="font-semibold text-[#0A2352]">Tinjau Keputusan</span>, lalu pilih{' '}
            <span className="font-semibold text-[#92400E]">Setuju dan Masukkan ke Rekomendasi Pengembangan</span>.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-[#E2E8F0] rounded-[10px]">
          <table className="w-full min-w-[820px] text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#F8FAFC] text-[#0A2352] font-bold border-b border-[#E2E8F0] text-[12px]">
                <th className="py-3 px-3 text-center w-12">No.</th>
                <th className="py-3 px-4 min-w-[210px]">Mata Kuliah</th>
                <th className="py-3 px-4 min-w-[155px]">Ditugaskan Sekjur</th>
                <th className="py-3 px-3 text-center w-24">Status Gap</th>
                <th className="py-3 px-4 min-w-[180px]">Jenis Rekomendasi</th>
                <th className="py-3 px-4 min-w-[230px]">Keterangan Rekomendasi</th>
                <th className="py-3 px-4 min-w-[185px]">Status Keputusan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] bg-white">
              {recommendations.map((item, idx) => (
                <tr key={item.id || item.code} className="hover:bg-[#F8FAFC]/80 align-top">
                  <td className="py-3.5 px-3 text-center text-[#51607A] font-medium">
                    {idx + 1}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-[#0A2352] text-[13.5px]">
                      {item.mataKuliah}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] mt-0.5">
                      {item.code} • Semester {item.semester} • {item.sks} SKS
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1.5">
                      {(item.ditugaskanSekjur || []).map((code) => (
                        <span
                          key={code}
                          title={KAJUR_LECTURER_NAMES[code] || code}
                          className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#EEF2FF] border border-[#CBD5E1] text-[#0A2352] font-semibold text-[11.5px]"
                        >
                          {code}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${
                        item.statusAnalisis === 'Cukup'
                          ? 'bg-[#DCFCE7] text-[#15803D]'
                          : 'bg-[#FEE2E2] text-[#B91C1C]'
                      }`}
                    >
                      {item.statusAnalisis}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-[#0F1B33]">
                    {item.jenisRekomendasi}
                  </td>
                  <td className="py-3.5 px-4 text-[#51607A] leading-relaxed">
                    {item.keteranganRekomendasi}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] text-[11.5px] font-semibold">
                      Masuk Rekomendasi Pengembangan
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RekomendasiPengembanganCard;
