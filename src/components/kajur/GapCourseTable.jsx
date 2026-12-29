import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Info,
  Search,
  ClipboardCheck,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { EksporExcelButton } from '../common/ExcelButton';
import CourseDetailDialog from './CourseDetailDialog';
import TinjauKeputusanDialog from './TinjauKeputusanDialog';
import {
  fetchKajurAnalisisGap,
  saveKajurAnalisisGapDecision
} from '../../services/kajurService';
import { isSameProdi } from '../sekjur/pemetaanDosenWaliUtils';
import {
  KAJUR_CLASS_KEYS,
  KAJUR_DECISION_STATUS,
  KAJUR_DECISION_UPDATED_EVENT,
  KAJUR_LECTURER_NAMES,
  loadStoredKajurDecisions,
  saveStoredKajurDecisions,
  mergeLiveCoursesWithDecisions,
  buildLecturerRecapFromGapCourses,
  exportGapAnalysisToExcel,
  formatKeputusanLabel,
  getDecisionSummaryText
} from './gapCourseUtils';

const VIEW_MODES = {
  COURSE: 'course',
  LECTURER: 'lecturer'
};

const DECISION_BADGE_STYLES = {
  [KAJUR_DECISION_STATUS.MENUNGGU_SEKJUR]:
    'bg-[#F1F5F9] text-[#64748B] border border-[#CBD5E1]',
  [KAJUR_DECISION_STATUS.MENUNGGU_KEPUTUSAN]:
    'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]',
  [KAJUR_DECISION_STATUS.DITOLAK_KAJUR]:
    'bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA]',
  [KAJUR_DECISION_STATUS.DISETUJUI_CATATAN]:
    'bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]',
  [KAJUR_DECISION_STATUS.REKOMENDASI_PENGEMBANGAN]:
    'bg-[#FEF3C7] text-[#92400E] border border-[#FCD34D]'
};

const ROOM_STATUS_PILL_STYLES = {
  issue: 'bg-[#FEF3C7] text-[#92400E]',
  missing: 'bg-[#F1F5F9] text-[#475569]',
  complete: 'bg-[#DCFCE7] text-[#15803D]',
  na: 'bg-[#F8FAFC] text-[#94A3B8]'
};

const ClassSlotRow = ({
  slotType,
  lecturerCode,
  koordCode,
  room,
  lecturerNameMap
}) => {
  const isTeori = slotType === 'teori';
  const isKoord = Boolean(lecturerCode && koordCode && lecturerCode === koordCode);
  const fullName = lecturerNameMap[lecturerCode] || KAJUR_LECTURER_NAMES[lecturerCode] || lecturerCode;
  const isRoomProblem = room && (room.status === 'bermasalah' || room.status === 'rusak');

  return (
    <div className="flex items-center gap-1.5 whitespace-nowrap">
      {/* T / P Marker (tanpa warna latar) */}
      <span className="w-3.5 text-[11px] font-bold text-[#0F1B33] inline-flex items-center justify-center shrink-0">
        {isTeori ? 'T' : 'P'}
      </span>

      {/* Lecturer Pill */}
      {lecturerCode ? (
        <span
          title={`${lecturerCode} — ${fullName}`}
          className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
            isKoord
              ? 'bg-[#FEF9C3] border-[#FCD34D] text-[#92400E]'
              : 'bg-[#EFF4FF] border-[#C7D7FE] text-[#1E3A8A]'
          }`}
        >
          {lecturerCode}
        </span>
      ) : (
        <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full border border-dashed border-[#CBD5E1] bg-white text-[#64748B] text-[11px] font-medium">
          + Belum
        </span>
      )}

      {/* Room Pill (from Laboran sarpras) */}
      {room ? (
        <span
          title={`${room.code} — ${room.name} (${room.capacity} orang)`}
          className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
            isRoomProblem
              ? 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E]'
              : 'bg-[#F1F5F9] border-[#CBD5E1] text-[#334155]'
          }`}
        >
          {room.code} · {room.capacity}
        </span>
      ) : (
        <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full border border-dashed border-[#CBD5E1] bg-white text-[#64748B] text-[11px] font-medium">
          + Belum
        </span>
      )}
    </div>
  );
};

const GapCourseTable = ({
  selectedTahun = '2026/2027',
  selectedSemester = 'Ganjil',
  selectedProdi = 'Semua Prodi',
  onExportSuccess
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState(VIEW_MODES.COURSE);
  const [detailCourse, setDetailCourse] = useState(null);
  const [reviewingCourse, setReviewingCourse] = useState(null);
  const [decisionsMap, setDecisionsMap] = useState(() =>
    loadStoredKajurDecisions()
  );

  // Live MySQL data from /api/kajur/analisis-gap (mata_kuliah + Sekjur + Laboran sarpras)
  const [rawCourses, setRawCourses] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setIsLoading(true);
      try {
        const data = await fetchKajurAnalisisGap({
          academicYear: selectedTahun,
          semester: selectedSemester
        });
        setRawCourses(data.courses || []);
        setRooms(data.rooms || []);
        setLecturers(data.lecturers || []);
        setFetchError('');
      } catch (err) {
        if (!silent) {
          setRawCourses([]);
          setFetchError(
            err?.message || 'Gagal memuat data analisis gap dari database.'
          );
        }
      } finally {
        if (!silent) setIsLoading(false);
      }
    },
    [selectedTahun, selectedSemester]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Refresh live Sekjur & Laboran data automatically when window regains focus
  useEffect(() => {
    const handleFocus = () => {
      loadData({ silent: true });
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [loadData]);

  // Sync automatically if decisions change in another tab/view
  useEffect(() => {
    const handleSync = () => {
      setDecisionsMap(loadStoredKajurDecisions());
    };
    window.addEventListener('storage', handleSync);
    window.addEventListener(KAJUR_DECISION_UPDATED_EVENT, handleSync);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener(KAJUR_DECISION_UPDATED_EVENT, handleSync);
    };
  }, []);

  const lecturerNameMap = useMemo(
    () => ({
      ...KAJUR_LECTURER_NAMES,
      ...Object.fromEntries(lecturers.map((l) => [l.code, l.name]))
    }),
    [lecturers]
  );

  const scopedRawCourses = useMemo(() => {
    if (!selectedProdi || selectedProdi === 'Semua Prodi') return rawCourses;
    return rawCourses.filter((c) => isSameProdi(c.prodi, selectedProdi));
  }, [rawCourses, selectedProdi]);

  const allCourses = useMemo(
    () =>
      mergeLiveCoursesWithDecisions({
        courses: scopedRawCourses,
        rooms,
        decisionsMap
      }),
    [scopedRawCourses, rooms, decisionsMap]
  );

  const lecturerRecap = useMemo(
    () => buildLecturerRecapFromGapCourses(allCourses, lecturerNameMap),
    [allCourses, lecturerNameMap]
  );

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return allCourses;
    return allCourses.filter(
      (item) =>
        item.mataKuliah.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query) ||
        formatKeputusanLabel(item.keputusan).toLowerCase().includes(query) ||
        item.ditugaskanSekjur.some(
          (code) =>
            code.toLowerCase().includes(query) ||
            (lecturerNameMap[code] || '').toLowerCase().includes(query)
        )
    );
  }, [allCourses, searchQuery, lecturerNameMap]);

  const filteredLecturers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return lecturerRecap;
    return lecturerRecap.filter(
      (lecturer) =>
        lecturer.code.toLowerCase().includes(query) ||
        lecturer.name.toLowerCase().includes(query) ||
        lecturer.courses.some(
          (c) =>
            c.code.toLowerCase().includes(query) ||
            c.mataKuliah.toLowerCase().includes(query)
        )
    );
  }, [lecturerRecap, searchQuery]);

  const handleSaveDecision = async (course, payload) => {
    try {
      const res = await saveKajurAnalisisGapDecision({
        courseId: course.id,
        academicYear: selectedTahun,
        semester: selectedSemester,
        status: payload.status,
        alasanPenolakan: payload.alasanPenolakan || '',
        catatan: payload.catatan || '',
        jenisRekomendasi: payload.jenisRekomendasi || '',
        keteranganRekomendasi: payload.keteranganRekomendasi || '',
        assignedLecturers: payload.assignedLecturers || course.ditugaskanSekjur || []
      });

      setRawCourses(res.courses || []);
      setRooms(res.rooms || []);
      setLecturers(res.lecturers || []);

      const updatedDecisions = {
        ...decisionsMap,
        [course.code]: payload
      };
      setDecisionsMap(updatedDecisions);
      saveStoredKajurDecisions(updatedDecisions, allCourses);
      setReviewingCourse(null);

      if (onExportSuccess) {
        const label = formatKeputusanLabel(payload.status);
        onExportSuccess(
          `Keputusan untuk ${course.code} (${course.mataKuliah}) disimpan: ${label}.`,
          false
        );
      }
    } catch (err) {
      if (onExportSuccess) {
        onExportSuccess(
          err?.message || 'Gagal menyimpan keputusan Kajur ke database.',
          true
        );
      }
    }
  };

  const handleExport = () => {
    try {
      exportGapAnalysisToExcel(filteredCourses, filteredLecturers);
      if (onExportSuccess) {
        onExportSuccess(
          'Data Analisis Gap & Penugasan berhasil diekspor ke Excel.'
        );
      }
    } catch (error) {
      console.error('Failed to export gap analysis:', error);
      if (onExportSuccess) {
        onExportSuccess('Gagal mengekspor data Analisis Gap ke Excel.', true);
      }
    }
  };

  const renderDecisionCell = (item) => {
    const isWaitingSekjur =
      item.keputusan === KAJUR_DECISION_STATUS.MENUNGGU_SEKJUR;
    const isPendingDecision =
      item.keputusan === KAJUR_DECISION_STATUS.MENUNGGU_KEPUTUSAN;
    const badgeStyle =
      DECISION_BADGE_STYLES[item.keputusan] ||
      DECISION_BADGE_STYLES[KAJUR_DECISION_STATUS.MENUNGGU_KEPUTUSAN];
    const summaryText = getDecisionSummaryText(item.decisionDetail);

    return (
      <div className="flex flex-col items-start gap-2 min-w-[205px]">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold leading-tight ${badgeStyle}`}
        >
          {formatKeputusanLabel(item.keputusan)}
        </span>

        {item.revisionHistory && isPendingDecision && (
          <p className="text-[11px] text-[#1D4ED8] leading-snug">
            Usulan diperbarui Sekjur, silakan tinjau kembali.
          </p>
        )}

        {isPendingDecision && item.needsCompetencyWarning && (
          <p className="inline-flex items-start gap-1 text-[11px] text-[#B45309] leading-snug">
            <AlertTriangle className="w-3.5 h-3.5 text-[#D97706] shrink-0 mt-0.5" />
            <span>Belum kompeten, perlu alasan atau catatan.</span>
          </p>
        )}

        {summaryText && (
          <p
            title={summaryText}
            className="text-[11.5px] text-[#51607A] leading-snug line-clamp-2 max-w-[230px]"
          >
            {summaryText}
          </p>
        )}

        <button
          type="button"
          disabled={isWaitingSekjur}
          onClick={() => setReviewingCourse(item)}
          title={
            isWaitingSekjur
              ? 'Menunggu Sekjur menugaskan dosen terlebih dahulu'
              : `Tinjau keputusan untuk ${item.mataKuliah}`
          }
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-semibold transition-colors whitespace-nowrap ${
            isWaitingSekjur
              ? 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
              : isPendingDecision
                ? 'bg-[#0A2352] hover:bg-[#071A3D] text-white shadow-2xs cursor-pointer'
                : 'bg-white border border-[#CBD5E1] text-[#0A2352] hover:border-[#0A2352] hover:bg-[#F8FAFC] cursor-pointer'
          }`}
        >
          <ClipboardCheck className="w-3.5 h-3.5 shrink-0" />
          <span>Tinjau Keputusan</span>
        </button>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-[16px] border border-[#E2E8F0] shadow-[0_2px_10px_rgba(10,35,82,0.03)] p-5 md:p-6 mb-6">
      {/* Header Title & Description */}
      <div className="mb-4">
        <h2 className="text-[18px] font-bold text-[#0F1B33] leading-snug">
          Rincian per Mata Kuliah dan Penugasan Dosen
        </h2>
        <p className="text-[13px] text-[#51607A] mt-1">
          Sistem menyusun rekomendasi dari kompetensi dosen. Sekjur memetakan penugasan, lalu Anda meninjau dan menyetujui atau menolaknya.
        </p>
      </div>

      {/* Single-Row Toolbar: Search, View Toggle Buttons, Ekspor Excel */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              viewMode === VIEW_MODES.COURSE
                ? 'Cari nama mata kuliah atau kode MK'
                : 'Cari nama dosen, kode dosen, atau mata kuliah'
            }
            className="w-full h-[40px] pl-10 pr-4 bg-white border border-[#CBD5E1] rounded-[8px] text-[13px] text-[#0F1B33] placeholder-[#94A3B8] focus:outline-none focus:border-[#0A2352] focus:ring-1 focus:ring-[#0A2352] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode(VIEW_MODES.COURSE)}
            className={`h-[40px] px-4 rounded-[8px] text-[13px] font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
              viewMode === VIEW_MODES.COURSE
                ? 'bg-[#0A2352] text-white border-[#0A2352] shadow-xs'
                : 'bg-white text-[#0F1B33] border-[#CBD5E1] hover:bg-[#F8FAFC]'
            }`}
          >
            Per mata kuliah
          </button>

          <button
            type="button"
            onClick={() => setViewMode(VIEW_MODES.LECTURER)}
            className={`h-[40px] px-4 rounded-[8px] text-[13px] font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
              viewMode === VIEW_MODES.LECTURER
                ? 'bg-[#0A2352] text-white border-[#0A2352] shadow-xs'
                : 'bg-white text-[#0F1B33] border-[#CBD5E1] hover:bg-[#F8FAFC]'
            }`}
          >
            Per dosen
          </button>

          <EksporExcelButton className="h-[40px]" onClick={handleExport} />
        </div>
      </div>

      {/* Legend: Koordinator, Pengampu, T/P, Belum dipilih */}
      {viewMode === VIEW_MODES.COURSE && !isLoading && !fetchError && (
        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] font-medium text-[#51607A]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-[4px] bg-[#FEF3C7] border border-[#FCD34D] inline-block" />
            <span>Koordinator</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-[4px] bg-[#EEF4FF] border border-[#C7D7FE] inline-block" />
            <span>Pengampu</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[#51607A]">
            <strong className="font-bold text-[#0F1B33]">T</strong>
            <span>= Teori ·</span>
            <strong className="font-bold text-[#0F1B33]">P</strong>
            <span>= Praktikum</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-[4px] bg-white border border-dashed border-[#CBD5E1] inline-block" />
            <span>Belum dipilih</span>
          </span>
        </div>
      )}

      {/* Table Area */}
      {isLoading ? (
        <div className="py-14 flex flex-col items-center justify-center gap-2.5 border border-[#E2E8F0] rounded-[12px] bg-[#F8FAFD] text-[#51607A]">
          <Loader2 size={24} className="animate-spin text-[#1B4FD8]" />
          <p className="text-[13.5px] font-medium">
            Memuat data penugasan Sekjur dan ruangan Laboran dari database...
          </p>
        </div>
      ) : fetchError ? (
        <div className="py-10 px-5 text-center border border-[#FECACA] rounded-[12px] bg-[#FEF2F2] text-[#B42318]">
          <p className="text-[13.5px] font-semibold">{fetchError}</p>
          <button
            type="button"
            onClick={loadData}
            className="mt-3 h-[36px] px-4 bg-white border border-[#FECACA] hover:bg-[#FEE4E2] text-[#B42318] font-bold text-[12.5px] rounded-[8px] transition-colors cursor-pointer"
          >
            Muat Ulang Data
          </button>
        </div>
      ) : viewMode === VIEW_MODES.COURSE ? (
        <div className="overflow-x-auto border border-[#D8E0EE] rounded-[12px]">
          <table className="w-full min-w-[1620px] border-collapse text-left">
            <thead>
              <tr className="bg-[#0A2352] text-white text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3.5 px-3.5 w-[54px] text-center">No.</th>
                <th className="py-3.5 px-4 min-w-[230px]">Mata Kuliah</th>
                {KAJUR_CLASS_KEYS.map((clsKey) => (
                  <th
                    key={clsKey}
                    className="py-3.5 px-3 text-center min-w-[215px]"
                  >
                    Kelas {clsKey}
                  </th>
                ))}
                <th className="py-3.5 px-3 text-center min-w-[115px]">
                  Kompeten
                </th>
                <th className="py-3.5 px-3 text-center min-w-[155px]">
                  Status Ruang
                </th>
                <th className="py-3.5 px-4 min-w-[225px]">
                  Keputusan Kajur
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] bg-white">
              {filteredCourses.length > 0 ? (
                filteredCourses.map((item) => {
                  const roomPillStyle =
                    ROOM_STATUS_PILL_STYLES[item.roomStatusInfo?.variant] ||
                    ROOM_STATUS_PILL_STYLES.missing;

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F8FAFC]/80 transition-colors align-top"
                    >
                      {/* No. */}
                      <td className="py-4 px-3.5 text-center text-[13px] text-[#51607A] font-medium">
                        {item.no}
                      </td>

                      {/* Mata Kuliah */}
                      <td className="py-4 px-4">
                        <div className="flex items-start gap-1.5">
                          <span className="text-[13.5px] font-bold text-[#0F1B33] leading-snug">
                            {item.mataKuliah}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDetailCourse({ ...item, name: item.mataKuliah });
                              }}
                              title={`Detail ${item.mataKuliah}`}
                              className="inline-flex align-middle ml-1.5 p-0.5 rounded-full text-[#1B4FD8] hover:text-[#0A2352] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                              aria-label={`Detail mata kuliah ${item.mataKuliah}`}
                            >
                              <Info className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        </div>
                        <div className="text-[12px] text-[#64748B] mt-1">
                          {item.code} • Semester {item.semester} • {item.sks} SKS
                          {item.koord ? ` • Koord: ${item.koord}` : ''}
                        </div>
                      </td>

                      {/* Kelas A - E */}
                      {KAJUR_CLASS_KEYS.map((clsKey) => {
                        const clsData = item.classes?.[clsKey] || {};
                        return (
                          <td key={clsKey} className="py-3.5 px-3">
                            {!item.hasTeori && !item.hasPraktik ? (
                              <span className="text-[11.5px] text-[#94A3B8]">
                                Tidak ada sesi
                              </span>
                            ) : (
                              <div className="space-y-1.5">
                                {item.hasTeori && (
                                  <ClassSlotRow
                                    slotType="teori"
                                    lecturerCode={clsData.teori}
                                    koordCode={item.koord}
                                    room={clsData.teoriRoom}
                                    lecturerNameMap={lecturerNameMap}
                                  />
                                )}
                                {item.hasPraktik && (
                                  <ClassSlotRow
                                    slotType="praktik"
                                    lecturerCode={clsData.praktik}
                                    koordCode={item.koord}
                                    room={clsData.praktikRoom}
                                    lecturerNameMap={lecturerNameMap}
                                  />
                                )}
                              </div>
                            )}
                          </td>
                        );
                      })}

                      {/* Kompeten */}
                      <td className="py-4 px-3 text-center">
                        <div
                          className={`text-[13px] font-bold ${
                            item.dosenKompeten === 0
                              ? 'text-[#DC2626]'
                              : 'text-[#0F1B33]'
                          }`}
                        >
                          {item.dosenKompeten} Dosen
                        </div>
                        <span
                          className={`inline-flex items-center justify-center mt-1.5 px-3 py-0.5 rounded-full text-[11px] font-semibold ${
                            item.status === 'Cukup'
                              ? 'bg-[#DCFCE7] text-[#15803D]'
                              : 'bg-[#FEE2E2] text-[#B91C1C]'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      {/* Status Ruang */}
                      <td className="py-4 px-3 text-center">
                        <span
                          className={`inline-flex items-center justify-center px-3 py-1.5 rounded-full text-[11.5px] font-semibold leading-tight max-w-[135px] ${roomPillStyle}`}
                        >
                          {item.roomStatusInfo?.label || 'Belum dipilih'}
                        </span>
                      </td>

                      {/* Keputusan Kajur */}
                      <td className="py-4 px-4">{renderDecisionCell(item)}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={5 + KAJUR_CLASS_KEYS.length}
                    className="py-8 text-center text-[13.5px] text-[#64748B]"
                  >
                    Tidak ada mata kuliah yang sesuai dengan pencarian Anda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto border border-[#D8E0EE] rounded-[12px]">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead>
              <tr className="bg-[#0A2352] text-white text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4 w-[52px]">No.</th>
                <th className="py-3.5 px-4 min-w-[230px]">Dosen</th>
                <th className="py-3.5 px-4 min-w-[270px]">
                  Mata Kuliah Ditugaskan
                </th>
                <th className="py-3.5 px-4 min-w-[125px]">Beban Ringkas</th>
                <th className="py-3.5 px-4 min-w-[165px]">Kesesuaian</th>
                <th className="py-3.5 px-4 min-w-[205px]">Status Keputusan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] bg-white">
              {filteredLecturers.length > 0 ? (
                filteredLecturers.map((lecturer, index) => (
                  <tr
                    key={lecturer.code}
                    className="hover:bg-[#F8FAFC]/80 transition-colors align-top"
                  >
                    <td className="py-4 px-4 text-[13px] text-[#51607A] font-medium">
                      {index + 1}
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center justify-center min-w-[36px] px-2 py-1 rounded-[6px] bg-[#EEF2FF] border border-[#CBD5E1] text-[#0A2352] font-bold text-[11.5px]">
                          {lecturer.code}
                        </span>
                        <div>
                          <div className="text-[13.5px] font-bold text-[#0F1B33] leading-snug">
                            {lecturer.name}
                          </div>
                          <div className="text-[11.5px] text-[#64748B] mt-0.5">
                            Inisial: {lecturer.code}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {lecturer.courses.map((course) => (
                          <span
                            key={`${lecturer.code}-${course.code}`}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-[12px] font-medium border ${
                              course.diLuarKompetensi
                                ? 'bg-[#FEE2E2] border-[#FECACA] text-[#B91C1C]'
                                : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F1B33]'
                            }`}
                          >
                            <span
                              className={`font-bold ${
                                course.diLuarKompetensi
                                  ? 'text-[#991B1B]'
                                  : 'text-[#0A2352]'
                              }`}
                            >
                              {course.code}
                            </span>
                            <span>{course.mataKuliah}</span>
                            <span
                              className={`text-[11px] ${
                                course.diLuarKompetensi
                                  ? 'text-[#B91C1C]/80'
                                  : 'text-[#64748B]'
                              }`}
                            >
                              ({course.sks} SKS)
                            </span>
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="text-[13px] font-bold text-[#0F1B33]">
                        {lecturer.courses.length} MK
                      </div>
                      <div className="text-[11.5px] text-[#64748B] mt-0.5">
                        Total {lecturer.totalSks} SKS MK
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      {lecturer.hasOutOfCompetency ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] text-[11.5px] font-semibold">
                          Ada di luar kompetensi
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#15803D] text-[11.5px] font-semibold">
                          Sesuai kompetensi
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {lecturer.approvedWithNotesCount > 0 && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[11px] font-semibold">
                            {lecturer.approvedWithNotesCount} Disetujui dgn Catatan
                          </span>
                        )}
                        {lecturer.developmentRecCount > 0 && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-semibold">
                            {lecturer.developmentRecCount} Rekomendasi
                          </span>
                        )}
                        {lecturer.rejectedCount > 0 && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#B91C1C] text-[11px] font-semibold">
                            {lecturer.rejectedCount} Ditolak Kajur
                          </span>
                        )}
                        {lecturer.pendingCount > 0 && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-[11px] font-semibold">
                            {lecturer.pendingCount} Menunggu Keputusan
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-[13.5px] text-[#64748B]"
                  >
                    Tidak ada data penugasan dosen yang sesuai dengan pencarian Anda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Mata Kuliah Dialog Modal */}
      {detailCourse && (
        <CourseDetailDialog
          isOpen={Boolean(detailCourse)}
          course={detailCourse}
          lecturerNameMap={lecturerNameMap}
          onClose={() => setDetailCourse(null)}
        />
      )}

      {/* Tinjau Keputusan Kajur Dialog Modal */}
      {reviewingCourse && (
        <TinjauKeputusanDialog
          isOpen={Boolean(reviewingCourse)}
          course={reviewingCourse}
          lecturerNameMap={lecturerNameMap}
          onClose={() => setReviewingCourse(null)}
          onSave={handleSaveDecision}
        />
      )}
    </div>
  );
};

export default GapCourseTable;
