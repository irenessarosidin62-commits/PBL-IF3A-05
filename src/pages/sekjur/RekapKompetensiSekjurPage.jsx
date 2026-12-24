import React, { useState, useEffect, useMemo } from 'react';
import { Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import SekjurNavbar from '../../components/sekjur/SekjurNavbar';
import SekjurSidebar from '../../components/sekjur/SekjurSidebar';
import SekjurSelectDropdown from '../../components/sekjur/SekjurSelectDropdown';
import Toast from '../../components/common/Toast';
import PageHeader from '../../components/common/PageHeader';
import { EksporExcelButton } from '../../components/common/ExcelButton';
import { useAuth } from '../../context/AuthContext';
import { getUserPageSubtitle } from '../../utils/userDisplay';
import {
  ACADEMIC_YEARS,
  SEMESTERS,
  CURRICULUMS,
  RECAP_STATUS,
  extractJurusanFromUnit,
  getProdiByJurusan
} from '../../constants/competencyConstants';
import {
  ADVISOR_COLUMNS,
  fetchCompetencyRecap,
  calculateAverage
} from '../../services/competencyService';
import { LECTURER_DIRECTORY } from '../../components/sekjur/distribusiBebanUtils';

// Ubah nama dosen dari API menjadi kode dosen (jika API belum menyertakan field kode)
const stripAcademicTitles = (fullName = '') =>
  String(fullName)
    .replace(/\b(Dr\.?|Ir\.?|Prof\.?|S\.T\.?|S\.S\.T\.?|S\.Kom\.?|S\.Si\.?|S\.Pd\.?|M\.Kom\.?|M\.Sc\.?|M\.T\.?|M\.Eng\.?|M\.Pd\.?|M\.Si\.?|M\.Ed\.?)\b/gi, '')
    .replace(/[.,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const resolveLecturerCode = (row) => {
  if (!row) return '-';
  const directCode = row.code || row.kode || row.inisial;
  if (directCode && String(directCode).trim()) {
    return String(directCode).trim().toUpperCase();
  }

  const rawName = String(row.name || '').trim();
  if (!rawName) return '-';

  const cleanedInput = stripAcademicTitles(rawName).toLowerCase();
  const matched = LECTURER_DIRECTORY.find((item) => {
    const cleanedDir = stripAcademicTitles(item.name).toLowerCase();
    return (
      cleanedDir === cleanedInput ||
      cleanedDir.startsWith(cleanedInput) ||
      cleanedInput.startsWith(cleanedDir)
    );
  });
  if (matched) return matched.code;

  const words = stripAcademicTitles(rawName).split(' ').filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] || ''}${words[1][0] || ''}`.toUpperCase();
};

// Cek apakah dosen wali merupakan dosen tidak tetap / industri
const isNonPermanentAdvisor = (row) => {
  if (!row) return false;
  if (row.isPermanent === false || row.wajibWali === false) return true;
  if (
    row.status === 'Tidak mengisi' ||
    row.status === 'Tidak wajib'
  ) {
    return true;
  }
  const typeText = String(
    row.employmentType || row.statusDosen || row.kategoriDosen || row.type || ''
  ).toLowerCase();
  return (
    typeText.includes('tidak tetap') ||
    typeText.includes('industri') ||
    typeText.includes('praktisi') ||
    typeText.includes('luar biasa')
  );
};

// Pewarnaan nilai Dosen Pengajar (skala 0-8) sama dengan halaman TU
const getTeacherScoreColor = (score) => {
  if (score === null || score === undefined) return 'text-slate';
  if (score >= 6) return 'text-[#0E5A2B] font-bold';
  if (score >= 3) return 'text-royal-blue font-bold';
  return 'text-[#6B4400] font-bold';
};

// Pewarnaan nilai Dosen Wali (skala 1-5) sama dengan halaman TU
const getAdvisorScoreColor = (score) => {
  if (score === null || score === undefined) return 'text-slate';
  if (score >= 4) return 'text-[#0E5A2B] font-bold';
  if (score === 3) return 'text-royal-blue font-bold';
  return 'text-[#6B4400] font-bold';
};

const RekapKompetensiSekjurPage = () => {
  const { user } = useAuth();
  const userJurusan =
    user?.jurusan || extractJurusanFromUnit(user?.unit || user?.prodi);
  const prodiList = useMemo(
    () => getProdiByJurusan(userJurusan),
    [userJurusan]
  );

  // Sidebar state
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('rekap');
  const [openDropdown, setOpenDropdown] = useState(null); // 'prodi' | 'tahun' | 'semester' | 'kurikulum' | null

  // Filter states (menggunakan daftar Prodi Laboran)
  const [prodi, setProdi] = useState(prodiList[0] || 'D3 Teknik Informatika');
  const [academicYear, setAcademicYear] = useState('2026/2027');
  const [semester, setSemester] = useState('Ganjil');
  const [curriculum, setCurriculum] = useState('Kurikulum 2026');

  // Role Tab: 'Dosen pengajar' | 'Dosen wali'
  const [activeTab, setActiveTab] = useState('Dosen pengajar');

  // Data aktual dari API /api/competency/recap (sama dengan halaman TU)
  const [teacherCourses, setTeacherCourses] = useState([]);
  const [teacherRecap, setTeacherRecap] = useState([]);
  const [advisorRecap, setAdvisorRecap] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  // Toast feedback
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const handleProdiChange = (nextProdi) => {
    setIsLoading(true);
    setProdi(nextProdi);
  };

  const handleAcademicYearChange = (nextYear) => {
    setIsLoading(true);
    setAcademicYear(nextYear);
  };

  const handleSemesterChange = (nextSemester) => {
    setIsLoading(true);
    setSemester(nextSemester);
  };

  const handleCurriculumChange = (nextCurriculum) => {
    setIsLoading(true);
    setCurriculum(nextCurriculum);
  };

  useEffect(() => {
    let isCancelled = false;

    fetchCompetencyRecap({
      jurusan: userJurusan,
      prodi,
      academicYear,
      semester,
      curriculum
    })
      .then((data) => {
        if (isCancelled) return;
        setTeacherCourses(data.courses || []);
        setTeacherRecap(data.teacherRecap || []);
        setAdvisorRecap(data.advisorRecap || []);
        setFetchError('');
      })
      .catch((err) => {
        if (isCancelled) return;
        const msg = err?.message || 'Gagal memuat data rekap kompetensi.';
        setTeacherCourses([]);
        setTeacherRecap([]);
        setAdvisorRecap([]);
        setFetchError(msg);
        showToast(msg, 'error');
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [userJurusan, prodi, academicYear, semester, curriculum]);

  // Ekspor Excel menggunakan kode dosen sesuai tab & filter aktif
  const handleExport = () => {
    try {
      const activeRows =
        activeTab === 'Dosen pengajar' ? teacherRecap : advisorRecap;

      if (!activeRows || activeRows.length === 0) {
        showToast(
          'Tidak ada data rekap kompetensi yang dapat diekspor untuk filter aktif.',
          'error'
        );
        return;
      }

      let exportData = [];
      if (activeTab === 'Dosen pengajar') {
        exportData = teacherRecap.map((d, index) => {
          const avg = calculateAverage(d.scores);
          const row = {
            No: index + 1,
            Dosen: resolveLecturerCode(d)
          };
          teacherCourses.forEach((c) => {
            row[c] = d.scores && d.scores[c] !== undefined ? d.scores[c] : '-';
          });
          row['Rata-rata'] = avg;
          row['Status'] =
            d.status === RECAP_STATUS.FILLED
              ? RECAP_STATUS.FILLED
              : RECAP_STATUS.NOT_FILLED;
          return row;
        });
      } else {
        exportData = advisorRecap.map((d, index) => {
          const nonPermanent = isNonPermanentAdvisor(d);
          const avg = nonPermanent ? '-' : calculateAverage(d.scores);
          const row = {
            No: index + 1,
            Dosen: resolveLecturerCode(d)
          };
          ADVISOR_COLUMNS.forEach((col) => {
            row[col.label] =
              !nonPermanent && d.scores && d.scores[col.key] !== undefined
                ? d.scores[col.key]
                : '-';
          });
          row['Rata-rata'] = avg;
          row['Status'] = nonPermanent
            ? 'Tidak mengisi'
            : d.status === RECAP_STATUS.FILLED
              ? RECAP_STATUS.FILLED
              : RECAP_STATUS.NOT_FILLED;
          return row;
        });
      }

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      const sheetName =
        activeTab === 'Dosen pengajar'
          ? 'Rekap Dosen Pengajar'
          : 'Rekap Dosen Wali';
      XLSX.utils.book_append_sheet(wb, ws, sheetName);

      const fileName = `rekap_kompetensi_${activeTab
        .toLowerCase()
        .replace(/\s+/g, '_')}_${prodi
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')}_${curriculum
        .toLowerCase()
        .replace(/\s+/g, '_')}_${academicYear.replace(
        '/',
        '-'
      )}_${semester.toLowerCase()}.xlsx`;
      XLSX.writeFile(wb, fileName);

      showToast(`Rekap kompetensi (${activeTab}) berhasil diekspor ke Excel.`);
    } catch {
      showToast('Gagal mengekspor data ke Excel.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F6FB] text-[#0F1B33] font-sans flex flex-col">
      {/* Top Navbar */}
      <SekjurNavbar
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
      />

      {/* Main Layout: Sidebar + Content */}
      <div className="flex-1 flex w-full relative">
        <SekjurSidebar
          isOpen={isSidebarOpen}
          activeMenu={activeMenu}
          onSelectMenu={(menuId) => setActiveMenu(menuId)}
        />

        {/* Konten Utama (mode baca saja, mengikuti struktur Rekap Kompetensi TU) */}
        <main className="flex-1 min-w-0 transition-all duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full">
          <div className="w-full max-w-[1400px] mx-auto animate-page-enter">
            {/* 1. Header Halaman */}
            <PageHeader
              title="Rekap Kompetensi"
              subtitle={getUserPageSubtitle(user, 'Sekretaris Jurusan')}
            />

            {/* 2. Baris Filter (1 baris) & Tombol Ekspor Excel */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 mb-6">
              <div className="flex flex-wrap items-center gap-3.5">
                <SekjurSelectDropdown
                  id="rekap-sekjur-prodi"
                  label="Program Studi"
                  options={prodiList}
                  value={prodi}
                  onChange={handleProdiChange}
                  isOpen={openDropdown === 'prodi'}
                  onToggle={() =>
                    setOpenDropdown((prev) => (prev === 'prodi' ? null : 'prodi'))
                  }
                  onCloseDropdown={() => setOpenDropdown(null)}
                  buttonWidthClass="w-full sm:w-[215px]"
                />
                <SekjurSelectDropdown
                  id="rekap-sekjur-tahun"
                  label="Tahun ajaran"
                  options={ACADEMIC_YEARS}
                  value={academicYear}
                  onChange={handleAcademicYearChange}
                  isOpen={openDropdown === 'tahun'}
                  onToggle={() =>
                    setOpenDropdown((prev) => (prev === 'tahun' ? null : 'tahun'))
                  }
                  onCloseDropdown={() => setOpenDropdown(null)}
                  buttonWidthClass="w-full sm:w-[165px] xl:w-[185px]"
                />
                <SekjurSelectDropdown
                  id="rekap-sekjur-semester"
                  label="Semester"
                  options={SEMESTERS}
                  value={semester}
                  onChange={handleSemesterChange}
                  isOpen={openDropdown === 'semester'}
                  onToggle={() =>
                    setOpenDropdown((prev) =>
                      prev === 'semester' ? null : 'semester'
                    )
                  }
                  onCloseDropdown={() => setOpenDropdown(null)}
                  buttonWidthClass="w-full sm:w-[155px] xl:w-[175px]"
                />
                <SekjurSelectDropdown
                  id="rekap-sekjur-kurikulum"
                  label="Kurikulum"
                  options={CURRICULUMS}
                  value={curriculum}
                  onChange={handleCurriculumChange}
                  isOpen={openDropdown === 'kurikulum'}
                  onToggle={() =>
                    setOpenDropdown((prev) =>
                      prev === 'kurikulum' ? null : 'kurikulum'
                    )
                  }
                  onCloseDropdown={() => setOpenDropdown(null)}
                  buttonWidthClass="w-full sm:w-[175px] xl:w-[195px]"
                />
              </div>

              <EksporExcelButton
                size="lg"
                className="self-start xl:self-auto"
                onClick={handleExport}
              />
            </div>

            {/* 3. Tab Rekap Kompetensi */}
            <div className="flex items-center gap-2 mb-4">
              <button
                type="button"
                onClick={() => setActiveTab('Dosen pengajar')}
                className={`h-[40px] px-5 text-[14px] rounded-[8px] transition-all duration-200 ease-out active:scale-[0.98] cursor-pointer ${
                  activeTab === 'Dosen pengajar'
                    ? 'bg-navy text-white font-bold shadow-xs'
                    : 'bg-white border border-line text-ink font-semibold hover:bg-slate/5'
                }`}
              >
                Dosen pengajar
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('Dosen wali')}
                className={`h-[40px] px-5 text-[14px] rounded-[8px] transition-all duration-200 ease-out active:scale-[0.98] cursor-pointer ${
                  activeTab === 'Dosen wali'
                    ? 'bg-navy text-white font-bold shadow-xs'
                    : 'bg-white border border-line text-ink font-semibold hover:bg-slate/5'
                }`}
              >
                Dosen wali
              </button>
            </div>

            {/* 4. Tabel Rekap Kompetensi (baris = dosen, kolom = mata kuliah / aspek A-F) */}
            <div
              key={activeTab}
              className="bg-white rounded-[14px] border border-line overflow-hidden shadow-2xs mb-4 animate-fade-in"
            >
              {isLoading ? (
                <div className="py-16 px-6 flex flex-col items-center justify-center text-slate">
                  <Loader2
                    size={28}
                    className="animate-spin text-royal-blue mb-3"
                  />
                  <p className="text-[14px] font-medium">
                    Memuat data rekap kompetensi...
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  {activeTab === 'Dosen pengajar' ? (
                    <table className="w-full text-left border-collapse min-w-[680px] lg:min-w-0">
                      <thead>
                        <tr className="border-b border-line bg-white text-slate">
                          <th
                            scope="col"
                            className="py-3.5 px-2.5 xl:px-3 text-[12px] xl:text-[12.5px] font-bold text-center whitespace-nowrap w-10 xl:w-12"
                          >
                            No
                          </th>
                          <th
                            scope="col"
                            className="py-3.5 px-3 xl:px-4 text-[12px] xl:text-[12.5px] font-bold whitespace-nowrap"
                          >
                            Dosen
                          </th>
                          {teacherCourses.map((course) => (
                            <th
                              key={course}
                              scope="col"
                              className="py-3 px-2 xl:px-2.5 text-[11.5px] xl:text-[12.5px] font-bold text-center leading-snug align-middle"
                            >
                              {course}
                            </th>
                          ))}
                          <th
                            scope="col"
                            className="py-3.5 px-2.5 xl:px-3 text-[12px] xl:text-[12.5px] font-bold text-center whitespace-nowrap"
                          >
                            Rata-rata
                          </th>
                          <th
                            scope="col"
                            className="py-3.5 px-3 xl:px-4 text-[12px] xl:text-[12.5px] font-bold text-center whitespace-nowrap"
                          >
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line/70">
                        {teacherRecap.length === 0 ? (
                          <tr>
                            <td
                              colSpan={teacherCourses.length + 4}
                              className="py-12 px-6 text-center text-[14px] text-slate"
                            >
                              {fetchError
                                ? fetchError
                                : 'Belum ada data rekap dosen pengajar untuk periode dan kurikulum ini.'}
                            </td>
                          </tr>
                        ) : (
                          teacherRecap.map((row, index) => {
                            const avg = calculateAverage(row.scores);
                            const isFilled = row.status === RECAP_STATUS.FILLED;
                            const lecturerCode = resolveLecturerCode(row);

                            return (
                              <tr
                                key={row.id || index}
                                className="hover:bg-slate/5 transition-colors"
                              >
                                <td className="py-3.5 px-2.5 xl:px-3 text-center text-[13.5px] font-semibold text-slate whitespace-nowrap">
                                  {index + 1}
                                </td>

                                <td className="py-3.5 px-3 xl:px-4 whitespace-nowrap">
                                  <span
                                    title={row.name || lecturerCode}
                                    className="text-[13.5px] font-bold text-ink leading-tight"
                                  >
                                    {lecturerCode}
                                  </span>
                                </td>

                                {teacherCourses.map((course) => {
                                  const val =
                                    row.scores &&
                                    row.scores[course] !== undefined
                                      ? row.scores[course]
                                      : null;
                                  return (
                                    <td
                                      key={course}
                                      className={`py-3.5 px-2 xl:px-2.5 text-center text-[13.5px] ${getTeacherScoreColor(
                                        val
                                      )}`}
                                    >
                                      {val !== null ? val : '–'}
                                    </td>
                                  );
                                })}

                                <td className="py-3.5 px-2.5 xl:px-3 text-center text-[13.5px] font-bold text-ink whitespace-nowrap">
                                  {avg !== '-' ? avg : '–'}
                                </td>

                                <td className="py-3.5 px-3 xl:px-4 text-center whitespace-nowrap">
                                  {isFilled ? (
                                    <span className="inline-flex px-2.5 py-1 bg-success-bg text-success-text text-[12px] font-semibold rounded-full">
                                      Terisi
                                    </span>
                                  ) : (
                                    <span className="inline-flex px-2.5 py-1 bg-warning-bg text-warning-text text-[12px] font-semibold rounded-full">
                                      Belum menginput
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  ) : (
                    <table className="w-full text-left border-collapse min-w-[680px] lg:min-w-0">
                      <thead>
                        <tr className="border-b border-line bg-white text-slate">
                          <th
                            scope="col"
                            className="py-3.5 px-2.5 xl:px-3 text-[12px] xl:text-[12.5px] font-bold text-center whitespace-nowrap w-10 xl:w-12"
                          >
                            No
                          </th>
                          <th
                            scope="col"
                            className="py-3.5 px-3 xl:px-4 text-[12px] xl:text-[12.5px] font-bold whitespace-nowrap"
                          >
                            Dosen
                          </th>
                          {ADVISOR_COLUMNS.map((col) => (
                            <th
                              key={col.key}
                              scope="col"
                              className="py-3 px-2 xl:px-2.5 text-[11.5px] xl:text-[12.5px] font-bold text-center leading-snug align-middle"
                            >
                              {col.label}
                            </th>
                          ))}
                          <th
                            scope="col"
                            className="py-3.5 px-2.5 xl:px-3 text-[12px] xl:text-[12.5px] font-bold text-center whitespace-nowrap"
                          >
                            Rata-rata
                          </th>
                          <th
                            scope="col"
                            className="py-3.5 px-3 xl:px-4 text-[12px] xl:text-[12.5px] font-bold text-center whitespace-nowrap"
                          >
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line/70">
                        {advisorRecap.length === 0 ? (
                          <tr>
                            <td
                              colSpan={ADVISOR_COLUMNS.length + 4}
                              className="py-12 px-6 text-center text-[14px] text-slate"
                            >
                              {fetchError
                                ? fetchError
                                : 'Belum ada data rekap dosen wali untuk periode dan kurikulum ini.'}
                            </td>
                          </tr>
                        ) : (
                          advisorRecap.map((row, index) => {
                            const nonPermanent = isNonPermanentAdvisor(row);
                            const avg = nonPermanent
                              ? '-'
                              : calculateAverage(row.scores);
                            const isFilled =
                              !nonPermanent &&
                              row.status === RECAP_STATUS.FILLED;
                            const lecturerCode = resolveLecturerCode(row);

                            return (
                              <tr
                                key={row.id || index}
                                className="hover:bg-slate/5 transition-colors"
                              >
                                <td className="py-3.5 px-2.5 xl:px-3 text-center text-[13.5px] font-semibold text-slate whitespace-nowrap">
                                  {index + 1}
                                </td>

                                <td className="py-3.5 px-3 xl:px-4 whitespace-nowrap">
                                  <span
                                    title={row.name || lecturerCode}
                                    className="text-[13.5px] font-bold text-ink leading-tight"
                                  >
                                    {lecturerCode}
                                  </span>
                                </td>

                                {ADVISOR_COLUMNS.map((col) => {
                                  const val =
                                    !nonPermanent &&
                                    row.scores &&
                                    row.scores[col.key] !== undefined
                                      ? row.scores[col.key]
                                      : null;
                                  return (
                                    <td
                                      key={col.key}
                                      className={`py-3.5 px-2 xl:px-2.5 text-center text-[13.5px] ${getAdvisorScoreColor(
                                        val
                                      )}`}
                                    >
                                      {val !== null ? val : '–'}
                                    </td>
                                  );
                                })}

                                <td className="py-3.5 px-2.5 xl:px-3 text-center text-[13.5px] font-bold text-ink whitespace-nowrap">
                                  {avg !== '-' ? avg : '–'}
                                </td>

                                <td className="py-3.5 px-3 xl:px-4 text-center whitespace-nowrap">
                                  {nonPermanent ? (
                                    <span className="inline-flex px-2.5 py-1 bg-slate/10 text-slate text-[12px] font-semibold rounded-full">
                                      Tidak mengisi
                                    </span>
                                  ) : isFilled ? (
                                    <span className="inline-flex px-2.5 py-1 bg-success-bg text-success-text text-[12px] font-semibold rounded-full">
                                      Terisi
                                    </span>
                                  ) : (
                                    <span className="inline-flex px-2.5 py-1 bg-warning-bg text-warning-text text-[12px] font-semibold rounded-full">
                                      Belum menginput
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>

            {/* 5. Legenda Skala Bawah Tabel (mengikuti TU) */}
            <div className="text-[13px] font-medium text-slate py-2">
              {activeTab === 'Dosen pengajar' ? (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>Skala 0–8:</span>
                  <span className="text-[#0E5A2B] font-bold">
                    6–8{' '}
                    <span className="font-medium text-slate">
                      kompetensi kuat
                    </span>
                  </span>
                  <span className="text-royal-blue font-bold">
                    3–5 <span className="font-medium text-slate">cukup</span>
                  </span>
                  <span className="text-[#6B4400] font-bold">
                    0–2{' '}
                    <span className="font-medium text-slate">
                      perlu pengampu
                    </span>
                  </span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>Skala 1–5:</span>
                  <span className="text-[#0E5A2B] font-bold">
                    4–5{' '}
                    <span className="font-medium text-slate">
                      kompetensi kuat
                    </span>
                  </span>
                  <span className="text-royal-blue font-bold">
                    3 <span className="font-medium text-slate">cukup</span>
                  </span>
                  <span className="text-[#6B4400] font-bold">
                    1–2{' '}
                    <span className="font-medium text-slate">
                      perlu pengampu
                    </span>
                  </span>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Toast */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
};

export default RekapKompetensiSekjurPage;
