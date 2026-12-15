import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CalendarClock,
  Info,
  Lock,
  Search,
  SkipForward,
  CheckCircle2,
} from 'lucide-react';
import LaboranLayout from '../../components/laboran/LaboranLayout';
import CompetencyScaleGuide from '../../components/laboran/CompetencyScaleGuide';
import Toast from '../../components/common/Toast';
import { useAuth } from '../../context/AuthContext';
import {
  ACADEMIC_YEARS,
  SEMESTERS,
  SCORE_OPTIONS,
  getPeriodDeadlineInfo,
  getLaboranProdis,
} from '../../constants/laboranCompetencyConstants';
import {
  fetchLaboranCompetencyPeriod,
  saveDraftLaboranCompetencies,
  submitLaboranCompetencies,
  isCourseInSemester,
} from '../../services/laboranCompetencyService';

// Custom Dropdown for Period Header (Tahun Ajaran, Semester)
const PeriodDropdown = ({
  label,
  options,
  value,
  onChange,
  widthClass = 'w-auto',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`relative ${widthClass}`} ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full h-[48px] px-3 bg-white border rounded-[10px] flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
          isOpen
            ? 'border-royal-blue ring-2 ring-royal-blue/20'
            : 'border-line hover:border-slate/40 shadow-2xs'
        }`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="min-w-0">
          <span className="block text-[10px] text-royal-blue font-bold leading-tight truncate">
            {label}
          </span>
          <span className="block text-[13px] font-bold text-ink leading-tight mt-0.5 truncate">
            {value}
          </span>
        </div>
        <ChevronDown
          size={16}
          className={`text-slate shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-1.5 w-full min-w-[130px] bg-white border border-line rounded-[12px] p-1.5 shadow-xl z-30 animate-fade-in space-y-1"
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
                className={`w-full text-left px-3 py-2 rounded-[8px] text-[13px] transition-colors cursor-pointer ${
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

const getProdiStatusBadgeClass = (status) => {
  if (status === 'Terisi') {
    return 'bg-success-bg text-success-text';
  }
  if (status === 'Dilewati') {
    return 'bg-[#FEF3C7] text-[#B45309]';
  }
  return 'bg-[#FEE4E2] text-danger';
};

const LaboranCompetencyPage = () => {
  const { user } = useAuth();
  const userJurusan = user?.jurusan || 'Teknik Informatika';

  // Period filter states
  const [academicYear, setAcademicYear] = useState('2026/2027');
  const [semester, setSemester] = useState('Ganjil');

  // Stepper state per Program Studi (FR-57)
  const [prodiList, setProdiList] = useState(() =>
    getLaboranProdis(userJurusan)
  );
  const [currentStep, setCurrentStep] = useState(0);

  // Search & inside-card semester filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSemesterFilter, setSelectedSemesterFilter] = useState('all');
  const [isSemesterDropdownOpen, setIsSemesterDropdownOpen] = useState(false);
  const semesterDropdownRef = useRef(null);

  // Courses, skipped prodis, and submission state
  const [coursesByProdi, setCoursesByProdi] = useState({});
  const [skippedProdis, setSkippedProdis] = useState({});
  const [submittedAt, setSubmittedAt] = useState(null);
  const [serverDeadlineInfo, setServerDeadlineInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Read-only description tooltip popover
  const [activeCourseDesc, setActiveCourseDesc] = useState(null);
  const descPopoverRef = useRef(null);

  // Toast & submission state
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const deadlineInfo =
    serverDeadlineInfo || getPeriodDeadlineInfo(academicYear, semester);
  const isReadOnly = deadlineInfo.isExpired;

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchLaboranCompetencyPeriod({
        academicYear,
        semester,
      });
      setProdiList(data.prodis);
      setCoursesByProdi(data.coursesByProdi);
      setSkippedProdis(data.skippedProdis || {});
      setSubmittedAt(data.submittedAt || null);
      setServerDeadlineInfo(data.deadlineInfo || null);
    } catch (err) {
      showToast(err.message || 'Gagal memuat data kompetensi.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [academicYear, semester]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Click outside semester dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        semesterDropdownRef.current &&
        !semesterDropdownRef.current.contains(e.target)
      ) {
        setIsSemesterDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close info tooltip when clicking outside or pressing Escape
  useEffect(() => {
    const handleGlobalClick = (e) => {
      if (
        descPopoverRef.current &&
        !descPopoverRef.current.contains(e.target)
      ) {
        setActiveCourseDesc(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveCourseDesc(null);
      }
    };
    if (activeCourseDesc) {
      document.addEventListener('mousedown', handleGlobalClick);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleGlobalClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeCourseDesc]);

  const safeStepIndex = Math.min(currentStep, Math.max(0, prodiList.length - 1));
  const activeProdi = prodiList[safeStepIndex] || '';
  const isLastStep = safeStepIndex === prodiList.length - 1;
  const isCurrentSkipped = Boolean(skippedProdis[activeProdi]);

  const handleAcademicYearChange = (nextYear) => {
    setAcademicYear(nextYear);
    setServerDeadlineInfo(null);
    setCurrentStep(0);
    setSearchQuery('');
    setSelectedSemesterFilter('all');
    setActiveCourseDesc(null);
  };

  const handleSemesterPeriodChange = (nextSemester) => {
    setSemester(nextSemester);
    setServerDeadlineInfo(null);
    setCurrentStep(0);
    setSearchQuery('');
    setSelectedSemesterFilter('all');
    setActiveCourseDesc(null);
  };

  // Handle score change for a specific course (auto un-skips prodi if filled)
  const handleScoreChange = (courseId, newScore) => {
    if (isReadOnly) return;

    setCoursesByProdi((prev) => {
      const currentList = prev[activeProdi] || [];
      const updatedList = currentList.map((c) =>
        c.id === courseId
          ? { ...c, score: newScore === '' ? null : newScore }
          : c
      );
      return {
        ...prev,
        [activeProdi]: updatedList,
      };
    });

    if (newScore !== '' && skippedProdis[activeProdi]) {
      setSkippedProdis((prev) => {
        const next = { ...prev };
        delete next[activeProdi];
        return next;
      });
    }
  };

  const handleUnSkipCurrentProdi = () => {
    if (isReadOnly) return;
    setSkippedProdis((prev) => {
      const next = { ...prev };
      delete next[activeProdi];
      return next;
    });
  };

  // Courses for active prodi in active semester (Ganjil: 1,3,5,7 | Genap: 2,4,6,8)
  const periodCoursesForProdi = (coursesByProdi[activeProdi] || []).filter(
    (c) => isCourseInSemester(c, semester)
  );

  // Filtered by search & semester dropdown
  const filteredCourses = periodCoursesForProdi.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      c.code.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q);

    const matchesSemester =
      selectedSemesterFilter === 'all' ||
      String(c.semester) === String(selectedSemesterFilter);

    return matchesSearch && matchesSemester;
  });

  // Compute per-prodi statuses across all N program studi
  const getProdiStatus = (prodiName) => {
    if (skippedProdis[prodiName]) return 'Dilewati';
    const list = (coursesByProdi[prodiName] || []).filter((c) =>
      isCourseInSemester(c, semester)
    );
    if (list.length === 0) return 'Belum diisi';
    const allFilled = list.every(
      (c) => c.score !== null && c.score !== undefined && c.score !== ''
    );
    return allFilled ? 'Terisi' : 'Belum diisi';
  };

  const prodiStatuses = prodiList.map((p) => ({
    name: p,
    status: getProdiStatus(p),
  }));

  const skippedCount = prodiStatuses.filter(
    (p) => p.status === 'Dilewati'
  ).length;
  const mandatoryProdisCount = prodiList.length - skippedCount;
  const completedMandatoryCount = prodiStatuses.filter(
    (p) => p.status === 'Terisi'
  ).length;

  const canSubmit =
    !isReadOnly &&
    !isSubmitting &&
    mandatoryProdisCount > 0 &&
    completedMandatoryCount === mandatoryProdisCount;

  const activeProdiFilledCount = periodCoursesForProdi.filter(
    (c) => c.score !== null && c.score !== undefined && c.score !== ''
  ).length;
  const activeProdiStatus = getProdiStatus(activeProdi);

  const semesterFilterOptions =
    semester === 'Ganjil'
      ? [
          { value: 'all', label: 'Semua Semester' },
          { value: '1', label: 'Semester 1' },
          { value: '3', label: 'Semester 3' },
          { value: '5', label: 'Semester 5' },
          { value: '7', label: 'Semester 7' },
        ]
      : [
          { value: 'all', label: 'Semua Semester' },
          { value: '2', label: 'Semester 2' },
          { value: '4', label: 'Semester 4' },
          { value: '6', label: 'Semester 6' },
          { value: '8', label: 'Semester 8' },
        ];

  const handleGoPrev = () => {
    if (safeStepIndex > 0) {
      setCurrentStep(safeStepIndex - 1);
      setSearchQuery('');
      setSelectedSemesterFilter('all');
      setActiveCourseDesc(null);
    }
  };

  const handleGoNext = () => {
    if (safeStepIndex < prodiList.length - 1) {
      setCurrentStep(safeStepIndex + 1);
      setSearchQuery('');
      setSelectedSemesterFilter('all');
      setActiveCourseDesc(null);
    }
  };

  const handleSkipAndNext = () => {
    if (isReadOnly) return;

    setSkippedProdis((prev) => ({
      ...prev,
      [activeProdi]: true,
    }));

    if (safeStepIndex < prodiList.length - 1) {
      setCurrentStep(safeStepIndex + 1);
      setSearchQuery('');
      setSelectedSemesterFilter('all');
      setActiveCourseDesc(null);
      showToast(
        `Program studi ${activeProdi} ditandai Dilewati.`,
        'success'
      );
    } else {
      showToast(
        `Program studi ${activeProdi} ditandai Dilewati.`,
        'success'
      );
    }
  };

  const handleSaveDraft = async () => {
    if (isReadOnly || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await saveDraftLaboranCompetencies({
        academicYear,
        semester,
        jurusan: userJurusan,
        coursesByProdi,
        skippedProdis,
      });
      showToast('Draf matriks kompetensi berhasil disimpan.');
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan draf.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    if (!isLastStep || !canSubmit) return;
    setIsSubmitting(true);
    try {
      const res = await submitLaboranCompetencies({
        academicYear,
        semester,
        jurusan: userJurusan,
        prodis: prodiList,
        coursesByProdi,
        skippedProdis,
      });
      setSubmittedAt(res.submittedAt);
      showToast('Penilaian kompetensi berhasil dikirim!');
    } catch (err) {
      showToast(
        err.message || 'Gagal mengirim formulir kompetensi.',
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <LaboranLayout>
      {/* Title & Period Dropdowns (Tahun Ajaran & Semester saja) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="text-[26px] sm:text-[28px] font-bold text-navy leading-tight">
            Matriks Kompetensi Saya
          </h2>
          <p className="text-[14px] sm:text-[15px] text-slate mt-1 font-normal">
            Isi nilai 0–8 untuk tiap mata kuliah yang Anda ampu pada setiap program studi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <PeriodDropdown
            label="Tahun Ajaran"
            options={ACADEMIC_YEARS}
            value={academicYear}
            onChange={handleAcademicYearChange}
            widthClass="w-[132px]"
          />
          <PeriodDropdown
            label="Semester"
            options={SEMESTERS}
            value={semester}
            onChange={handleSemesterPeriodChange}
            widthClass="w-[116px]"
          />
        </div>
      </div>

      {/* Banner Batas Pengisian */}
      <div
        className={`rounded-[12px] border px-4 py-3.5 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
          isReadOnly
            ? 'bg-[#FEE4E2]/70 border-danger/30 text-danger'
            : 'bg-tint/60 border-royal-blue/25 text-navy'
        }`}
      >
        <div className="flex items-start sm:items-center gap-2.5">
          {isReadOnly ? (
            <Lock size={18} className="shrink-0 mt-0.5 sm:mt-0 text-danger" />
          ) : (
            <CalendarClock
              size={18}
              className="shrink-0 mt-0.5 sm:mt-0 text-royal-blue"
            />
          )}
          <div className="text-[13px] sm:text-[14px]">
            <span className="font-bold">
              Batas pengisian: {deadlineInfo.deadlineLabel}
            </span>
            {isReadOnly ? (
              <span className="block sm:inline sm:ml-2 font-medium text-danger/90">
                — Batas pengisian telah lewat. Formulir menjadi hanya baca.
              </span>
            ) : (
              <span className="block sm:inline sm:ml-2 font-normal text-slate">
                — Anda dapat melewati program studi di luar bidang Anda.
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {submittedAt && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-success-bg text-success-text text-[12px] font-bold">
              <CheckCircle2 size={13} />
              Sudah dikirim
            </span>
          )}
          <span
            className={`inline-flex px-3 py-1 rounded-full text-[12px] font-bold ${
              isReadOnly
                ? 'bg-danger text-white'
                : 'bg-royal-blue/10 text-royal-blue'
            }`}
          >
            {isReadOnly ? 'Hanya Baca' : 'Periode Aktif'}
          </span>
        </div>
      </div>

      {/* Petunjuk Skala Penilaian */}
      <CompetencyScaleGuide />

      {/* Header Langkah Program Studi (FR-57) */}
      <div className="bg-white border border-line rounded-[14px] p-4 sm:p-5 mb-4 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-tint text-royal-blue text-[12px] font-bold">
                Program studi {safeStepIndex + 1} dari {prodiList.length}
              </span>
              <span
                className={`inline-flex px-3 py-0.5 rounded-full text-[12px] font-semibold ${getProdiStatusBadgeClass(
                  activeProdiStatus
                )}`}
              >
                {activeProdiStatus}
              </span>
              <span className="text-[12px] text-slate font-medium">
                ({activeProdiFilledCount} dari {periodCoursesForProdi.length} mata kuliah terisi)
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
            {prodiStatuses.map((item, idx) => {
              const isCurrent = idx === safeStepIndex;
              let pillColor =
                'bg-white border-line text-slate hover:bg-slate/5';
              if (isCurrent) {
                pillColor =
                  'bg-navy border-navy text-white shadow-xs';
              } else if (item.status === 'Terisi') {
                pillColor =
                  'bg-success-bg border-success-text/20 text-success-text';
              } else if (item.status === 'Dilewati') {
                pillColor =
                  'bg-[#FEF3C7] border-[#D97706]/25 text-[#B45309]';
              }

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => {
                    setCurrentStep(idx);
                    setSearchQuery('');
                    setSelectedSemesterFilter('all');
                    setActiveCourseDesc(null);
                  }}
                  title={`${idx + 1}. ${item.name} (${item.status})`}
                  className={`h-8 min-w-[32px] px-2 rounded-[8px] border text-[12px] font-bold transition-colors cursor-pointer ${pillColor}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {isCurrentSkipped && (
          <div className="mt-3 pt-3 border-t border-line/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px] text-[#B45309]">
            <span>
              Program studi ini ditandai <strong>Dilewati</strong> (di luar bidang). Mengisi nilai akan mengaktifkan kembali prodi ini.
            </span>
            {!isReadOnly && (
              <button
                type="button"
                onClick={handleUnSkipCurrentProdi}
                className="text-royal-blue font-semibold hover:underline self-start sm:self-auto cursor-pointer"
              >
                Batalkan status lewati
              </button>
            )}
          </div>
        )}
      </div>

      {/* Search & Semester Filter Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-4">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari mata kuliah"
            className="w-full h-[44px] bg-white border border-line rounded-[10px] pl-4 pr-10 text-[13px] sm:text-[14px] text-ink placeholder:text-slate/60 focus:outline-none focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20 transition-all shadow-2xs"
          />
          <Search
            size={18}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate/50 pointer-events-none"
          />
        </div>

        <div className="relative min-w-[190px]" ref={semesterDropdownRef}>
          <button
            type="button"
            onClick={() => setIsSemesterDropdownOpen(!isSemesterDropdownOpen)}
            className={`w-full h-[44px] bg-white border rounded-[10px] px-4 flex items-center justify-between text-[13px] sm:text-[14px] text-ink focus:outline-none focus:ring-2 transition-all cursor-pointer ${
              isSemesterDropdownOpen
                ? 'border-royal-blue ring-2 ring-royal-blue/20'
                : 'border-line hover:border-slate/40'
            }`}
            aria-haspopup="listbox"
            aria-expanded={isSemesterDropdownOpen}
          >
            <span className="font-semibold">
              {selectedSemesterFilter === 'all'
                ? 'Semua Semester'
                : `Semester ${selectedSemesterFilter}`}
            </span>
            <ChevronDown
              size={18}
              className={`text-slate transition-transform duration-200 ${
                isSemesterDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {isSemesterDropdownOpen && (
            <div
              className="absolute right-0 mt-1.5 w-full bg-white border border-line rounded-[12px] p-1.5 shadow-xl z-30 animate-fade-in space-y-1"
              role="listbox"
            >
              {semesterFilterOptions.map((opt) => {
                const isSelected = selectedSemesterFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSelectedSemesterFilter(opt.value);
                      setIsSemesterDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-[8px] text-[13px] transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-tint text-royal-blue font-semibold border border-royal-blue/50'
                        : 'text-ink font-normal hover:bg-slate/5'
                    }`}
                    role="option"
                    aria-selected={isSelected}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Table Card */}
      <div className="w-full bg-white rounded-[14px] border border-line overflow-hidden shadow-2xs mb-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-line bg-white text-slate">
                <th
                  scope="col"
                  className="py-3.5 px-6 text-[13px] font-bold whitespace-nowrap"
                >
                  Kode
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-6 text-[13px] font-bold whitespace-nowrap"
                >
                  Mata kuliah
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-6 text-[13px] font-bold text-center whitespace-nowrap"
                >
                  Semester
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-6 text-[13px] font-bold text-center whitespace-nowrap"
                >
                  SKS
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-6 text-[13px] font-bold whitespace-nowrap min-w-[280px]"
                >
                  NILAI (0–8)
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-6 text-[13px] font-bold text-center whitespace-nowrap"
                >
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-slate text-[14px]"
                  >
                    Memuat data mata kuliah...
                  </td>
                </tr>
              ) : filteredCourses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate">
                    <p className="text-[14px] font-medium text-slate">
                      Tidak ada data mata kuliah yang cocok dengan filter atau pencarian pada semester {semester}.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredCourses.map((c, index) => {
                  const isFilled =
                    c.score !== null &&
                    c.score !== undefined &&
                    c.score !== '';
                  const hasPrevious =
                    c.previousScore !== null &&
                    c.previousScore !== undefined &&
                    c.previousScore !== '';
                  const isSameAsPrevious =
                    hasPrevious && String(c.score) === String(c.previousScore);
                  const isModifiedFromPrevious =
                    hasPrevious && String(c.score ?? '') !== String(c.previousScore);

                  const isDescOpen = activeCourseDesc?.id === c.id;
                  const isNearBottom =
                    index >= Math.max(0, filteredCourses.length - 2);

                  let rowStatus = 'Belum diisi';
                  if (isCurrentSkipped) {
                    rowStatus = 'Dilewati';
                  } else if (isFilled) {
                    rowStatus = 'Terisi';
                  }

                  return (
                    <tr
                      key={c.id || c.code}
                      className="hover:bg-slate/5 transition-colors duration-150"
                    >
                      {/* Kode */}
                      <td className="py-4 px-6 text-[14px] font-semibold text-ink whitespace-nowrap">
                        {c.code}
                      </td>

                      {/* Mata kuliah + read-only info popover */}
                      <td className="py-4 px-6 text-[14px] text-ink font-semibold whitespace-nowrap">
                        <div className="relative inline-flex items-center gap-2">
                          <span>{c.name}</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveCourseDesc(isDescOpen ? null : c);
                            }}
                            className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                              isDescOpen
                                ? 'bg-royal-blue text-white'
                                : 'text-royal-blue hover:bg-tint'
                            }`}
                            title={`Lihat deskripsi ${c.name} (hanya baca)`}
                            aria-label={`Deskripsi ${c.name}`}
                          >
                            <Info size={15} />
                          </button>

                          {isDescOpen && (
                            <div
                              ref={descPopoverRef}
                              onClick={(e) => e.stopPropagation()}
                              className={`absolute left-0 z-40 w-[285px] sm:w-[305px] max-w-[calc(100vw-60px)] bg-white border border-line rounded-[12px] p-3.5 shadow-xl animate-fade-in text-left whitespace-normal ${
                                isNearBottom
                                  ? 'bottom-full mb-2'
                                  : 'top-full mt-2'
                              }`}
                            >
                              <h4 className="text-[13px] font-bold text-navy leading-snug">
                                {c.name} ({c.code})
                              </h4>
                              <p className="text-[12px] text-slate mt-1.5 leading-relaxed font-normal break-words">
                                {c.description ||
                                  'Deskripsi mata kuliah belum tersedia.'}
                              </p>
                              <p className="text-[11px] text-slate/70 mt-2 pt-1.5 border-t border-line/60 font-medium">
                                Dikelola oleh KPS di data kurikulum (hanya baca).
                              </p>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Semester */}
                      <td className="py-4 px-6 text-[14px] text-slate text-center font-medium">
                        {c.semester}
                      </td>

                      {/* SKS */}
                      <td className="py-4 px-6 text-[14px] text-slate text-center font-medium">
                        {c.sks}
                      </td>

                      {/* NILAI (0-8) Select + Badge Dari semester lalu / Diubah */}
                      <td className="py-4 px-6">
                        <div className="space-y-1.5 max-w-[280px]">
                          <div className="relative">
                            <select
                              value={c.score ?? ''}
                              disabled={isReadOnly}
                              onChange={(e) =>
                                handleScoreChange(c.id, e.target.value)
                              }
                              className={`w-full h-[38px] border border-line rounded-[8px] pl-3 pr-8 text-[13px] appearance-none transition-colors shadow-2xs focus:outline-none focus:border-royal-blue focus:ring-1 focus:ring-royal-blue ${
                                isReadOnly
                                  ? 'bg-disabled-bg text-slate cursor-not-allowed'
                                  : isFilled
                                    ? 'bg-white text-ink font-semibold cursor-pointer hover:border-slate/40'
                                    : 'bg-white text-slate font-normal cursor-pointer hover:border-slate/40'
                              }`}
                            >
                              <option value="">Pilih nilai</option>
                              {SCORE_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                            <ChevronDown
                              size={16}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate pointer-events-none"
                            />
                          </div>

                          {/* FR-58 Penanda Nilai Awal Semester Lalu / Diubah */}
                          {isSameAsPrevious && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-tint text-royal-blue text-[11px] font-semibold">
                              Dari semester lalu
                            </span>
                          )}
                          {isModifiedFromPrevious && (
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#FEF3C7] text-[#B45309] text-[11px] font-semibold">
                                Diubah
                              </span>
                              <span className="text-[11px] text-slate">
                                Sebelumnya: {c.previousScore}
                              </span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Status Badge: Terisi | Belum diisi | Dilewati */}
                      <td className="py-4 px-6 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex px-3.5 py-1 text-[12px] font-semibold rounded-full min-w-[96px] justify-center ${getProdiStatusBadgeClass(
                            rowStatus
                          )}`}
                        >
                          {rowStatus}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Progres per Prodi & Step Navigation + Draft/Kirim */}
      <div className="bg-white border border-line rounded-[14px] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
        {/* Progress Per Prodi */}
        <div>
          <p className="text-[14px] font-bold text-ink">
            {completedMandatoryCount} dari {mandatoryProdisCount} prodi wajib terisi{' '}
            <span className="text-slate font-medium text-[13px]">
              ({prodiList.length} total prodi
              {skippedCount > 0 ? `, ${skippedCount} dilewati` : ''})
            </span>
          </p>
          <p className="text-[12px] text-slate mt-0.5 font-normal">
            {isReadOnly
              ? 'Batas pengisian telah lewat. Formulir dalam mode hanya baca.'
              : 'Kirim aktif di langkah terakhir setelah semua prodi yang tidak dilewati terisi.'}
          </p>
        </div>

        {/* Navigation & Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isReadOnly || isSubmitting}
            className={`h-[42px] px-4 border rounded-[10px] font-bold text-[13px] sm:text-[14px] transition-all focus:outline-none focus:ring-2 ${
              !isReadOnly && !isSubmitting
                ? 'border-royal-blue text-royal-blue bg-white hover:bg-tint active:scale-[0.98] cursor-pointer focus:ring-royal-blue'
                : 'border-line text-slate/40 bg-disabled-bg cursor-not-allowed opacity-70'
            }`}
          >
            Simpan draf
          </button>

          <button
            type="button"
            onClick={handleGoPrev}
            disabled={safeStepIndex === 0}
            className={`h-[42px] px-4 border rounded-[10px] font-semibold text-[13px] sm:text-[14px] inline-flex items-center gap-1.5 transition-all focus:outline-none focus:ring-2 focus:ring-royal-blue ${
              safeStepIndex === 0
                ? 'border-line text-slate/40 bg-disabled-bg cursor-not-allowed'
                : 'border-line bg-white text-ink hover:bg-slate/5 cursor-pointer'
            }`}
          >
            <ChevronLeft size={16} />
            <span>Kembali</span>
          </button>

          {!isReadOnly && (
            <button
              type="button"
              onClick={handleSkipAndNext}
              disabled={isSubmitting}
              className="h-[42px] px-4 border border-[#D97706]/35 bg-[#FEF3C7]/60 hover:bg-[#FEF3C7] text-[#B45309] font-semibold text-[13px] sm:text-[14px] rounded-[10px] inline-flex items-center gap-1.5 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber"
            >
              <SkipForward size={15} />
              <span>Lanjut tanpa mengisi</span>
            </button>
          )}

          {!isLastStep ? (
            <button
              type="button"
              onClick={handleGoNext}
              className="h-[42px] px-5 bg-royal-blue hover:bg-[#153eb5] text-white font-bold text-[13px] sm:text-[14px] rounded-[10px] inline-flex items-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-royal-blue"
            >
              <span>Lanjut</span>
              <ChevronRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit}
              className={`h-[42px] px-6 rounded-[10px] font-bold text-[13px] sm:text-[14px] transition-all focus:outline-none focus:ring-2 ${
                canSubmit
                  ? 'bg-royal-blue hover:bg-[#153eb5] text-white active:scale-[0.98] cursor-pointer shadow-xs focus:ring-royal-blue'
                  : 'bg-[#D1D5DB] text-[#6B7280] cursor-not-allowed opacity-80'
              }`}
            >
              Kirim
            </button>
          )}
        </div>
      </div>

      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </LaboranLayout>
  );
};

export default LaboranCompetencyPage;
