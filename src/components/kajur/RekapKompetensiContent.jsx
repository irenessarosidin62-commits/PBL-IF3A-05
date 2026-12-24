import React, { useState, useMemo, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useAuth } from '../../context/AuthContext';
import KajurFilterBar from './KajurFilterBar';
import SekjurFilterBar from '../sekjur/SekjurFilterBar';
import RekapTable from './RekapTable';
import RekapWaliTable from './RekapWaliTable';
import Toast from '../common/Toast';
import PageHeader from '../common/PageHeader';
import { EksporExcelButton } from '../common/ExcelButton';
import { getUserPageSubtitle } from '../../utils/userDisplay';
import { COURSES_BY_PRODI, DOSEN_WALI_DATA } from './rekapKompetensiData';
import { getLaboranProdis } from '../../constants/laboranCompetencyConstants';
import { extractJurusanFromUnit, getProdiByJurusan } from '../../constants/competencyConstants';

const LaboranStyleProdiDropdown = ({ options, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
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
  }, [isOpen]);

  return (
    <div className="relative min-w-[235px]" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full h-[44px] bg-white border rounded-[10px] px-4 flex items-center justify-between text-[13px] sm:text-[14px] text-ink focus:outline-none focus:ring-2 transition-all cursor-pointer ${
          isOpen
            ? 'border-royal-blue ring-2 ring-royal-blue/20'
            : 'border-line hover:border-slate/40'
        }`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Filter Program Studi"
      >
        <span className="font-semibold truncate">{value}</span>
        <ChevronDown
          size={18}
          className={`text-slate shrink-0 ml-2 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-1.5 w-full min-w-[260px] bg-white border border-line rounded-[12px] p-1.5 shadow-xl z-50 animate-fade-in space-y-1 max-h-64 overflow-y-auto"
          role="listbox"
        >
          {options.map((opt) => {
            const isSelected = value === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  onChange(opt);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-[8px] text-[13px] transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-tint text-royal-blue font-semibold border border-royal-blue/50'
                    : 'text-ink font-normal hover:bg-slate/5'
                }`}
                role="option"
                aria-selected={isSelected}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const hasUnfilledTeacherScore = (course) => {
  const rekap = course?.rekap || {};
  return ['dwi', 'swono', 'nadya', 'sri'].some((key) => {
    const val = rekap[key];
    return val === '-' || val === null || val === undefined || val === '';
  });
};

const hasUnfilledWaliData = (wali) => {
  const scores = wali?.scores || {};
  const hasMissingScore = Object.values(scores).some(
    (val) => val === '-' || val === null || val === undefined || val === ''
  );
  return hasMissingScore || wali?.tindakLanjut === 'Belum Diisi';
};

const RekapKompetensiContent = ({ role = 'Kajur', readOnly = false }) => {
  const { user } = useAuth();
  const isSekjur = role === 'Sekjur';
  const isReadOnly = readOnly || isSekjur;

  const userJurusan = user?.jurusan || extractJurusanFromUnit(user?.unit);
  const laboranProdiOptions = useMemo(
    () => getLaboranProdis(userJurusan),
    [userJurusan]
  );

  // Filter States (Header)
  const [selectedTahun, setSelectedTahun] = useState('2026/2027');
  const [selectedSemester, setSelectedSemester] = useState('Ganjil');
  const [selectedProdi, setSelectedProdi] = useState(() =>
    (isSekjur
      ? getLaboranProdis(user?.jurusan || extractJurusanFromUnit(user?.unit))[0]
      : getProdiByJurusan(user?.jurusan || extractJurusanFromUnit(user?.unit))[0]) ||
    'D3 Teknik Informatika'
  );
  const rekapProdiKey = selectedProdi;

  // Content Tabs & Controls State (Kajur default: Dosen Wali sesuai desain Kajur; Sekjur default: Dosen Pengajar)
  const [activeTab, setActiveTab] = useState(isSekjur ? 'pengajar' : 'wali');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSemester, setFilterSemester] = useState('Semua Semester');
  const [onlyUnfilled, setOnlyUnfilled] = useState(false);

  // State untuk data Dosen Wali per Prodi (hanya Kajur yang dapat mengubah tindak lanjut)
  const [waliDataByProdi, setWaliDataByProdi] = useState(DOSEN_WALI_DATA);

  // Toast State
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const handleUpdateTindakLanjut = (itemId, newValue) => {
    if (isReadOnly) return;
    setWaliDataByProdi((prev) => ({
      ...prev,
      [selectedProdi]: (prev[selectedProdi] || []).map((item) =>
        item.id === itemId ? { ...item, tindakLanjut: newValue } : item
      )
    }));
    showToast('Rencana tindak lanjut berhasil diperbarui!');
  };

  const handleSemesterChange = (newSemester) => {
    setSelectedSemester(newSemester);
    setFilterSemester('Semua Semester');
  };

  const handleProdiChange = (newProdi) => {
    setSelectedProdi(newProdi);
    setFilterSemester('Semua Semester');
    setSearchQuery('');
  };

  // Derive available semester options untuk Pengajar (Ganjil: 1, 3, 5, 7)
  const availableSemesters = useMemo(() => {
    if (selectedSemester === 'Ganjil') {
      return [1, 3, 5, 7];
    }
    return [];
  }, [selectedSemester]);

  // Data calculation untuk Dosen Pengajar
  const displayedCourses = useMemo(() => {
    if (userJurusan !== 'Teknik Informatika') {
      return [];
    }
    if (selectedSemester === 'Genap') {
      return [];
    }
    if (isSekjur && selectedTahun !== '2026/2027') {
      return [];
    }

    const dataSource = COURSES_BY_PRODI[rekapProdiKey] || [];

    return dataSource
      .filter((item) => {
        // 0. Strict semester parity filter: Ganjil = only odd semesters (1, 3, 5, 7)
        if (selectedSemester === 'Ganjil' && Number(item.semester) % 2 === 0) {
          return false;
        }

        // 1. Search Query filter
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const matchesName = item.name.toLowerCase().includes(query);
          const matchesCode = item.code.toLowerCase().includes(query);
          const matchesKoor = item.penugasan?.koordinator?.toLowerCase().includes(query);
          const matchesP1 = item.penugasan?.pengajar1?.toLowerCase().includes(query);
          if (!matchesName && !matchesCode && !matchesKoor && !matchesP1) {
            return false;
          }
        }

        // 2. Filter Semester dropdown
        if (filterSemester !== 'Semua Semester') {
          const targetSem = filterSemester.replace('Semester ', '').trim();
          if (String(item.semester) !== targetSem) {
            return false;
          }
        }

        // 3. Checkbox filter "Hanya yang belum mengisi" (mode Sekjur)
        if (isSekjur && onlyUnfilled && !hasUnfilledTeacherScore(item)) {
          return false;
        }

        return true;
      })
      .map((item, index) => ({
        ...item,
        no: index + 1
      }));
  }, [
    userJurusan,
    isSekjur,
    selectedTahun,
    rekapProdiKey,
    selectedSemester,
    searchQuery,
    filterSemester,
    onlyUnfilled
  ]);

  // Data calculation untuk Dosen Wali
  const displayedWali = useMemo(() => {
    if (selectedSemester === 'Genap') {
      return [];
    }
    if (isSekjur && selectedTahun !== '2026/2027') {
      return [];
    }

    const dataSource = waliDataByProdi[rekapProdiKey] || [];

    return dataSource.filter((item) => {
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesNip = item.nip.toLowerCase().includes(query);
        const matchesTindak = item.tindakLanjut?.toLowerCase().includes(query);
        if (!matchesName && !matchesNip && !matchesTindak) {
          return false;
        }
      }

      if (isSekjur && onlyUnfilled && !hasUnfilledWaliData(item)) {
        return false;
      }

      return true;
    });
  }, [
    isSekjur,
    selectedTahun,
    waliDataByProdi,
    rekapProdiKey,
    selectedSemester,
    searchQuery,
    onlyUnfilled
  ]);

  // Empty Message dinamis
  const emptyMessage = useMemo(() => {
    if (isSekjur && selectedTahun !== '2026/2027') {
      return `Belum ada data rekap kompetensi untuk Tahun Ajaran ${selectedTahun}.`;
    }
    if (selectedSemester === 'Genap') {
      return 'Belum ada data (Masa perkuliahan aktif saat ini adalah Semester Ganjil 2026/2027).';
    }
    if (activeTab === 'wali') {
      if ((waliDataByProdi[rekapProdiKey] || []).length === 0) {
        return `Belum ada data dosen wali untuk program studi ${selectedProdi}.`;
      }
      if (isSekjur && onlyUnfilled) {
        return 'Tidak ada data dosen wali yang belum mengisi sesuai filter aktif.';
      }
      return 'Tidak ada data dosen wali yang cocok dengan pencarian.';
    }
    if ((COURSES_BY_PRODI[rekapProdiKey] || []).length === 0) {
      return `Belum ada data mata kuliah untuk program studi ${selectedProdi}.`;
    }
    if (isSekjur && onlyUnfilled) {
      return 'Tidak ada data yang belum mengisi sesuai filter aktif.';
    }
    return 'Tidak ada data mata kuliah yang ditemukan.';
  }, [
    isSekjur,
    selectedTahun,
    selectedSemester,
    selectedProdi,
    rekapProdiKey,
    activeTab,
    waliDataByProdi,
    onlyUnfilled
  ]);

  // Export / Ekspor Excel Functionality
  const handleExportExcel = () => {
    try {
      if (activeTab === 'wali') {
        if (displayedWali.length === 0) {
          showToast('Tidak ada data dosen wali untuk diekspor.', 'error');
          return;
        }

        const headers = [
          'No',
          'NIP',
          'Nama Dosen',
          'A. Perwalian',
          'B. Biaya Kuliah',
          'C. Kurikulum',
          'D. Peraturan',
          'E. Komunikasi',
          'F. Motivasi',
          'Rata-rata',
          'Hasil Evaluasi',
          'Rencana Tindak Lanjut'
        ];

        const rows = displayedWali.map((w, idx) => [
          w.no || idx + 1,
          w.nip,
          w.name,
          w.scores?.perwalian ?? '-',
          w.scores?.biayaKuliah ?? '-',
          w.scores?.kurikulum ?? '-',
          w.scores?.peraturan ?? '-',
          w.scores?.komunikasi ?? '-',
          w.scores?.motivasi ?? '-',
          typeof w.average === 'number' ? w.average.toFixed(1) : w.average,
          w.evaluasi ?? '-',
          w.tindakLanjut ?? '-'
        ]);

        const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
        ws['!cols'] = [
          { wch: 5 },
          { wch: 12 },
          { wch: 28 },
          { wch: 14 },
          { wch: 16 },
          { wch: 14 },
          { wch: 14 },
          { wch: 15 },
          { wch: 14 },
          { wch: 12 },
          { wch: 18 },
          { wch: 32 }
        ];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Rekap Dosen Wali');
        const fileName = isSekjur
          ? 'Rekap_Kompetensi_Dosen_Wali.xlsx'
          : `rekap_dosen_wali_${selectedProdi}_${selectedSemester}_${selectedTahun.replace('/', '-')}.xlsx`;
        XLSX.writeFile(wb, fileName);
      } else {
        if (displayedCourses.length === 0) {
          showToast('Tidak ada data mata kuliah untuk diekspor.', 'error');
          return;
        }

        const headers = [
          'No',
          'Kode',
          'Mata Kuliah',
          'Semester',
          'Rekap Dwi A.',
          'Rekap Swono S.',
          'Rekap Nadya S.',
          'Rekap Sri R.',
          'Min Koordinator',
          'Min Pengajar',
          'Koordinator',
          'Pengajar 1',
          'Pengajar 2',
          'Pengajar 3',
          'Pengajar 4'
        ];

        const rows = displayedCourses.map((c, idx) => [
          idx + 1,
          c.code,
          c.name,
          c.semester,
          c.rekap?.dwi ?? '-',
          c.rekap?.swono ?? '-',
          c.rekap?.nadya ?? '-',
          c.rekap?.sri ?? '-',
          c.nilaiMinimal?.koordinator ?? 6,
          c.nilaiMinimal?.pengajar ?? 4,
          c.penugasan?.koordinator ?? '-',
          c.penugasan?.pengajar1 ?? '-',
          c.penugasan?.pengajar2 ?? '-',
          c.penugasan?.pengajar3 ?? '-',
          c.penugasan?.pengajar4 ?? '-'
        ]);

        const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
        ws['!cols'] = [
          { wch: 5 },
          { wch: 10 },
          { wch: 32 },
          { wch: 10 },
          { wch: 14 },
          { wch: 14 },
          { wch: 14 },
          { wch: 14 },
          { wch: 16 },
          { wch: 14 },
          { wch: 15 },
          { wch: 15 },
          { wch: 15 },
          { wch: 15 },
          { wch: 15 }
        ];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Rekap Kompetensi');
        const fileName = isSekjur
          ? 'Rekap_Kompetensi_Dosen_Pengajar.xlsx'
          : `rekap_kompetensi_${selectedProdi}_${selectedSemester}_${selectedTahun.replace('/', '-')}.xlsx`;
        XLSX.writeFile(wb, fileName);
      }

      showToast('Data rekap kompetensi berhasil diekspor ke Excel!');
    } catch {
      showToast('Gagal mengekspor data ke Excel.', 'error');
    }
  };

  // Dinamis Judul & Search Placeholder
  const pageTitle = isSekjur
    ? 'Rekap Kompetensi Dosen'
    : activeTab === 'wali'
      ? 'Rekap Kompetensi Dosen Wali'
      : 'Rekap Kompetensi Dosen';

  const searchPlaceholder =
    activeTab === 'wali' ? 'Cari nama dosen' : 'Cari nama dosen atau mata kuliah';

  return (
    <>
      <div className="w-full">
        {/* Header Row */}
        {isSekjur ? (
          <PageHeader
            title={pageTitle}
            subtitle={getUserPageSubtitle(user, 'Sekretaris Jurusan')}
            actions={
              <>
                <SekjurFilterBar
                  selectedTahun={selectedTahun}
                  onTahunChange={setSelectedTahun}
                  selectedSemester={selectedSemester}
                  onSemesterChange={handleSemesterChange}
                  selectedProdi={selectedProdi}
                  onProdiChange={handleProdiChange}
                  hideProdi
                />
                <LaboranStyleProdiDropdown
                  options={laboranProdiOptions}
                  value={selectedProdi}
                  onChange={handleProdiChange}
                />
              </>
            }
          />
        ) : (
          <PageHeader
            title={pageTitle}
            subtitle={getUserPageSubtitle(user, 'Kepala Jurusan')}
            actions={
              <KajurFilterBar
                selectedTahun={selectedTahun}
                onTahunChange={setSelectedTahun}
                selectedSemester={selectedSemester}
                onSemesterChange={handleSemesterChange}
                selectedProdi={selectedProdi}
                onProdiChange={handleProdiChange}
                jurusan={userJurusan}
              />
            }
          />
        )}

        {/* Tabs: Dosen Pengajar / Dosen Wali */}
        <div className="flex items-center gap-2.5 mb-5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('pengajar');
              setSearchQuery('');
            }}
            className={`text-xs sm:text-[13.5px] font-bold py-2 px-5 rounded-[8px] transition-all cursor-pointer ${
              activeTab === 'pengajar'
                ? 'bg-[#0D2554] text-white shadow-xs'
                : 'bg-white border border-[#0D2554] text-[#0D2554] hover:bg-[#E8EEFC]'
            }`}
          >
            Dosen Pengajar
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('wali');
              setSearchQuery('');
            }}
            className={`text-xs sm:text-[13.5px] font-bold py-2 px-5 rounded-[8px] transition-all cursor-pointer ${
              activeTab === 'wali'
                ? 'bg-[#0D2554] text-white shadow-xs'
                : 'bg-white border border-[#0D2554] text-[#0D2554] hover:bg-[#E8EEFC]'
            }`}
          >
            Dosen Wali
          </button>
        </div>

        {/* Search, Filter Semester, Checkbox Belum Mengisi (Sekjur), dan Ekspor Excel */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 mb-5">
          <div className="relative w-full md:flex-1">
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-[42px] bg-white border border-[#CBD5E1] rounded-[9px] px-4 text-[14px] text-[#0F1B33] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1B4FD8] focus:ring-2 focus:ring-[#1B4FD8]/15 transition"
            />
          </div>

          {activeTab === 'pengajar' && (
            <div className="relative w-full md:w-auto shrink-0">
              <select
                value={filterSemester}
                onChange={(e) => setFilterSemester(e.target.value)}
                disabled={availableSemesters.length === 0}
                className={`h-[42px] w-full md:w-auto appearance-none bg-white border border-[#CBD5E1] rounded-[9px] pl-4 pr-9 text-[14px] font-medium text-[#0F1B33] transition ${
                  availableSemesters.length === 0
                    ? 'opacity-60 cursor-not-allowed bg-gray-50'
                    : 'cursor-pointer hover:border-[#1B4FD8] focus:outline-none focus:border-[#1B4FD8] focus:ring-1 focus:ring-[#1B4FD8]'
                }`}
              >
                <option value="Semua Semester">
                  {availableSemesters.length === 0
                    ? 'Tidak Ada Semester Aktif'
                    : 'Semua Semester'}
                </option>
                {availableSemesters.map((sem) => (
                  <option key={sem} value={`Semester ${sem}`}>
                    Semester {sem}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
              />
            </div>
          )}

          {isSekjur && (
            <label className="inline-flex items-center gap-2 h-[42px] px-3.5 bg-white border border-[#CBD5E1] rounded-[9px] text-[13px] font-semibold text-[#0F1B33] cursor-pointer select-none shrink-0 hover:border-[#0A2352] transition-colors">
              <input
                type="checkbox"
                checked={onlyUnfilled}
                onChange={(e) => setOnlyUnfilled(e.target.checked)}
                className="w-4 h-4 rounded accent-[#0A2352] cursor-pointer"
              />
              <span>Hanya yang belum mengisi</span>
            </label>
          )}

          <EksporExcelButton
            className="w-full md:w-auto"
            onClick={handleExportExcel}
          />
        </div>

        {/* Table: RekapTable (Dosen Pengajar) ATAU RekapWaliTable (Dosen Wali) */}
        {activeTab === 'wali' ? (
          <RekapWaliTable
            data={displayedWali}
            emptyMessage={emptyMessage}
            onUpdateTindakLanjut={isReadOnly ? undefined : handleUpdateTindakLanjut}
            readOnly={isReadOnly}
          />
        ) : (
          <RekapTable data={displayedCourses} emptyMessage={emptyMessage} />
        )}
      </div>

      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </>
  );
};

export default RekapKompetensiContent;
