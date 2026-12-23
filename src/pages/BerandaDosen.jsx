import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Info,
  CalendarClock,
  Lock,
  Search,
  SkipForward
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo.png';
import CompetencyScaleGuide from '../components/laboran/CompetencyScaleGuide';
import Toast from '../components/common/Toast';
import {
  ACADEMIC_YEARS,
  SEMESTERS,
  SCORE_OPTIONS,
  getPeriodDeadlineInfo,
  getLaboranProdis
} from '../constants/laboranCompetencyConstants';
import {
  ADVISOR_ASPECTS,
  extractJurusanFromUnit
} from '../constants/competencyConstants';
import {
  fetchDosenCompetencyPeriod,
  saveDraftDosenCompetencies,
  submitDosenCompetencies,
  isCourseInSemester
} from '../services/dosenCompetencyService';

const ADVISOR_ASPECT_ITEMS = ADVISOR_ASPECTS.map((aspect, idx) => ({
  id: 101 + idx,
  letter: aspect.code,
  title: aspect.title,
  options: aspect.levels.map((desc, lvlIdx) => ({
    level: String(lvlIdx + 1),
    text: `${lvlIdx + 1}. ${desc}`
  }))
}));

const getInitials = (name) => {
  if (!name || typeof name !== 'string') return '??';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '??';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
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

// Dropdown periode identik dengan LaboranCompetencyPage
const PeriodDropdown = ({
  label,
  options,
  value,
  onChange,
  widthClass = 'w-auto'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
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
    <div className={`relative ${widthClass}`} ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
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

const BerandaDosen = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fallbackJurusan =
    user?.jurusan || extractJurusanFromUnit(user?.unit || user?.prodi);

  // Filter periode (Tahun Ajaran & Semester saja di header, sama dengan Laboran)
  const [selectedTahun, setSelectedTahun] = useState('2026/2027');
  const [selectedSemester, setSelectedSemester] = useState('Ganjil');
  const [currentStep, setCurrentStep] = useState(0);

  // Data dari backend MySQL
  const [dosenProfile, setDosenProfile] = useState(null);
  const [prodiList, setProdiList] = useState(() =>
    getLaboranProdis(fallbackJurusan)
  );
  const [coursesByProdi, setCoursesByProdi] = useState({});
  const [skippedProdis, setSkippedProdis] = useState({});
  const [waliScores, setWaliScores] = useState({
    A: null,
    B: null,
    C: null,
    D: null,
    E: null,
    F: null
  });
  const [submittedAt, setSubmittedAt] = useState(null);
  const [serverDeadlineInfo, setServerDeadlineInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const deadlineInfo =
    serverDeadlineInfo ||
    getPeriodDeadlineInfo(selectedTahun, selectedSemester);
  const isReadOnly = deadlineInfo.isExpired;

  // Profile popover
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileDropdownRef = useRef(null);

  // Tab, Search, & Semester Filter
  const [activeTab, setActiveTab] = useState('pengajar'); // 'pengajar' | 'wali'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSemesterFilter, setSelectedSemesterFilter] = useState('all');
  const [isSemesterDropdownOpen, setIsSemesterDropdownOpen] = useState(false);
  const semesterDropdownRef = useRef(null);

  // Read-only course description popover (sama dengan Laboran)
  const [activeCourseDesc, setActiveCourseDesc] = useState(null);
  const descPopoverRef = useRef(null);

  // Toast & modal konfirmasi
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Ambil data kompetensi Dosen dari API MySQL setiap periode berubah
  useEffect(() => {
    let isCancelled = false;

    fetchDosenCompetencyPeriod({
      academicYear: selectedTahun,
      semester: selectedSemester
    })
      .then((data) => {
        if (isCancelled) return;
        setDosenProfile(data.dosenProfile || null);
        if (Array.isArray(data.prodis) && data.prodis.length > 0) {
          setProdiList(data.prodis);
        }
        setCoursesByProdi(data.coursesByProdi || {});
        setSkippedProdis(data.skippedProdis || {});
        setWaliScores({
          A: data.waliScores?.A ?? null,
          B: data.waliScores?.B ?? null,
          C: data.waliScores?.C ?? null,
          D: data.waliScores?.D ?? null,
          E: data.waliScores?.E ?? null,
          F: data.waliScores?.F ?? null
        });
        setSubmittedAt(data.submittedAt || null);
        setServerDeadlineInfo(data.deadlineInfo || null);
      })
      .catch((err) => {
        if (isCancelled) return;
        showToast(
          err?.message || 'Gagal memuat data matriks kompetensi dosen.',
          'error'
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [selectedTahun, selectedSemester]);

  // Click-outside & Escape handler
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(e.target)
      ) {
        setIsProfileOpen(false);
      }
      if (
        semesterDropdownRef.current &&
        !semesterDropdownRef.current.contains(e.target)
      ) {
        setIsSemesterDropdownOpen(false);
      }
      if (
        descPopoverRef.current &&
        !descPopoverRef.current.contains(e.target)
      ) {
        setActiveCourseDesc(null);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsProfileOpen(false);
        setIsSemesterDropdownOpen(false);
        setActiveCourseDesc(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const safeStepIndex = Math.min(currentStep, Math.max(0, prodiList.length - 1));
  const activeProdi = prodiList[safeStepIndex] || '';
  const isLastStep = safeStepIndex === prodiList.length - 1;
  const isCurrentSkipped = Boolean(skippedProdis[activeProdi]);

  const handleTahunChange = (nextTahun) => {
    setIsLoading(true);
    setSelectedTahun(nextTahun);
    setServerDeadlineInfo(null);
    setCurrentStep(0);
    setSearchQuery('');
    setSelectedSemesterFilter('all');
    setActiveCourseDesc(null);
  };

  const handleSemesterChange = (nextSem) => {
    setIsLoading(true);
    setSelectedSemester(nextSem);
    setServerDeadlineInfo(null);
    setCurrentStep(0);
    setSearchQuery('');
    setSelectedSemesterFilter('all');
    setActiveCourseDesc(null);
  };

  const handlePengajarScoreChange = (courseId, newScore) => {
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
        [activeProdi]: updatedList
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

  const handleWaliScoreChange = (aspectLetter, level) => {
    if (isReadOnly) return;
    setWaliScores((prev) => ({
      ...prev,
      [aspectLetter]: level
    }));
  };

  // Mata kuliah untuk prodi yang sedang dibuka di stepper (selaras dengan Laboran)
  const periodCoursesForProdi = useMemo(() => {
    if (!activeProdi) return [];
    return (coursesByProdi[activeProdi] || []).filter((c) =>
      isCourseInSemester(c, selectedSemester)
    );
  }, [activeProdi, coursesByProdi, selectedSemester]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return periodCoursesForProdi.filter((c) => {
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.code && c.code.toLowerCase().includes(q));
      const matchesSemester =
        selectedSemesterFilter === 'all' ||
        String(c.semester) === String(selectedSemesterFilter);
      return matchesSearch && matchesSemester;
    });
  }, [periodCoursesForProdi, searchQuery, selectedSemesterFilter]);

  const semesterFilterOptions =
    selectedSemester === 'Ganjil'
      ? [
          { value: 'all', label: 'Semua Semester' },
          { value: '1', label: 'Semester 1' },
          { value: '3', label: 'Semester 3' },
          { value: '5', label: 'Semester 5' },
          { value: '7', label: 'Semester 7' }
        ]
      : [
          { value: 'all', label: 'Semua Semester' },
          { value: '2', label: 'Semester 2' },
          { value: '4', label: 'Semester 4' },
          { value: '6', label: 'Semester 6' },
          { value: '8', label: 'Semester 8' }
        ];

  // Status tiap prodi di stepper (identik dengan Laboran)
  const getProdiStatus = (prodiName) => {
    if (skippedProdis[prodiName]) return 'Dilewati';
    const list = (coursesByProdi[prodiName] || []).filter((c) =>
      isCourseInSemester(c, selectedSemester)
    );
    if (list.length === 0) return 'Belum diisi';
    const allFilled = list.every(
      (c) => c.score !== null && c.score !== undefined && c.score !== ''
    );
    return allFilled ? 'Terisi' : 'Belum diisi';
  };

  const prodiStatuses = prodiList.map((p) => ({
    name: p,
    status: getProdiStatus(p)
  }));

  const skippedCount = prodiStatuses.filter(
    (p) => p.status === 'Dilewati'
  ).length;
  const mandatoryProdisCount = prodiList.length - skippedCount;
  const completedMandatoryCount = prodiStatuses.filter(
    (p) => p.status === 'Terisi'
  ).length;

  const activeProdiFilledCount = periodCoursesForProdi.filter(
    (c) => c.score !== null && c.score !== undefined && c.score !== ''
  ).length;
  const activeProdiStatus = getProdiStatus(activeProdi);

  const filledWali = ADVISOR_ASPECT_ITEMS.filter((a) => {
    const val = waliScores[a.letter];
    return val !== null && val !== undefined && val !== '';
  }).length;
  const allWaliFilled = filledWali === ADVISOR_ASPECT_ITEMS.length;

  const canSubmit =
    !isReadOnly &&
    !isSubmitting &&
    mandatoryProdisCount > 0 &&
    completedMandatoryCount === mandatoryProdisCount &&
    allWaliFilled;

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
      [activeProdi]: true
    }));

    if (safeStepIndex < prodiList.length - 1) {
      setCurrentStep(safeStepIndex + 1);
      setSearchQuery('');
      setSelectedSemesterFilter('all');
      setActiveCourseDesc(null);
    }
    showToast(`Program studi ${activeProdi} ditandai Dilewati.`);
  };

  const handleLogout = () => {
    if (logout) {
      logout();
    }
    navigate('/login');
  };

  const handleSaveDraft = async () => {
    if (isReadOnly || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await saveDraftDosenCompetencies({
        academicYear: selectedTahun,
        semester: selectedSemester,
        coursesByProdi,
        skippedProdis,
        waliScores
      });
      showToast('Draf matriks kompetensi berhasil disimpan.');
    } catch (err) {
      showToast(err?.message || 'Gagal menyimpan draf.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const executeFinalSubmit = async () => {
    if (!isLastStep || !canSubmit) return;
    setIsSubmitting(true);
    try {
      const res = await submitDosenCompetencies({
        academicYear: selectedTahun,
        semester: selectedSemester,
        coursesByProdi,
        skippedProdis,
        waliScores
      });
      setSubmittedAt(res.submittedAt);
      showToast('Penilaian kompetensi berhasil dikirim!');
    } catch (err) {
      showToast(
        err?.message || 'Gagal mengirim formulir kompetensi.',
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = () => {
    if (!isLastStep || isReadOnly || isSubmitting) return;
    if (!canSubmit) {
      setShowConfirmModal(true);
      return;
    }
    executeFinalSubmit();
  };

  const confirmSubmit = () => {
    setShowConfirmModal(false);
    executeFinalSubmit();
  };

  const lecturerName = dosenProfile?.name || user?.name || 'Dosen';
  const lecturerNik =
    dosenProfile?.nik ||
    dosenProfile?.nip ||
    user?.nik ||
    user?.nip ||
    '-';
  const lecturerProdi =
    dosenProfile?.prodi ||
    user?.prodi ||
    `Jurusan ${dosenProfile?.jurusan || fallbackJurusan}`;
  const lecturerInitials = getInitials(lecturerName);

  return (
    <div className="min-h-screen bg-ice text-ink font-sans flex flex-col selection:bg-amber selection:text-amber-ink pt-[74px]">
      {/* Fixed Top Navbar (lebar penuh sama dengan LaboranNavbar) */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-navy text-white border-b border-white/10 h-[74px]">
        <div className="w-full px-4 sm:px-8 h-full flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <img
              src={logo}
              alt="SIAP-PBM Logo"
              className="w-10 h-10 object-contain rounded-xl"
            />
            <div>
              <h1 className="text-[19px] font-bold tracking-tight text-white leading-tight">
                SIAP–PBM
              </h1>
              <p className="text-[12px] text-white/70 font-medium">
                Politeknik Negeri Batam
              </p>
            </div>
          </div>

          {/* Profile Pill Button */}
          <div className="relative" ref={profileDropdownRef}>
            <button
              type="button"
              onClick={() => setIsProfileOpen((prev) => !prev)}
              className="flex items-center gap-2.5 bg-white/10 hover:bg-white/15 active:scale-[0.97] border border-white/15 pl-1.5 pr-4 py-1.5 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-royal-blue focus:ring-offset-2 focus:ring-offset-navy cursor-pointer"
              title="Menu Profil"
              aria-expanded={isProfileOpen}
              aria-haspopup="true"
            >
              <div className="w-7 h-7 rounded-full bg-amber text-amber-ink font-bold text-xs flex items-center justify-center">
                {lecturerInitials}
              </div>
              <span className="text-[14px] font-semibold text-white">
                Profil Saya
              </span>
            </button>

            {isProfileOpen && (
              <div
                className="absolute right-0 mt-2.5 w-72 bg-white border border-line rounded-[14px] p-5 shadow-xl z-50 animate-scale-up origin-top-right text-ink"
                role="menu"
              >
                <div className="flex items-start gap-3 pb-3 border-b border-line">
                  <div className="w-10 h-10 rounded-full bg-amber text-amber-ink font-extrabold text-sm flex items-center justify-center shrink-0">
                    {lecturerInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[15px] font-bold text-navy truncate leading-tight">
                      {lecturerName}
                    </h3>
                    <p className="text-[12px] text-slate mt-0.5 font-medium">
                      NIK: {lecturerNik}
                    </p>
                    <span className="inline-block mt-1 px-2.5 py-0.5 bg-tint text-royal-blue font-bold text-[11px] rounded-md">
                      Dosen
                    </span>
                  </div>
                </div>

                <div className="py-3 text-[13px]">
                  <p className="font-semibold text-ink">Unit Kerja</p>
                  <p className="text-slate mt-0.5 font-medium leading-snug">
                    {lecturerProdi}
                  </p>
                </div>

                <div className="pt-3 border-t border-line">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 bg-[#FEE4E2] hover:bg-[#FECDCA] active:scale-[0.98] text-danger font-semibold py-2.5 px-4 rounded-[10px] text-[13px] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-danger cursor-pointer"
                    role="menuitem"
                  >
                    <LogOut size={16} strokeWidth={2.2} />
                    <span>Keluar dari Akun</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area (selaras dengan LaboranLayout) */}
      <main className="flex-1 min-w-0 px-4 sm:px-8 py-8">
        <div className="max-w-[1140px] mx-auto animate-page-enter">
          {/* Title & Period Dropdowns (Tahun Ajaran & Semester saja, 1 baris persis Laboran) */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-[26px] sm:text-[28px] font-bold text-navy leading-tight">
                Matriks Kompetensi Saya
              </h2>
              <p className="text-[14px] sm:text-[15px] text-slate mt-1 font-normal">
                Isi nilai 0–8 untuk tiap mata kuliah yang Anda ampu pada setiap program studi dan aspek dosen wali.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <PeriodDropdown
                label="Tahun Ajaran"
                options={ACADEMIC_YEARS}
                value={selectedTahun}
                onChange={handleTahunChange}
                widthClass="w-[132px]"
              />
              <PeriodDropdown
                label="Semester"
                options={SEMESTERS}
                value={selectedSemester}
                onChange={handleSemesterChange}
                widthClass="w-[116px]"
              />
            </div>
          </div>

          {/* Banner Batas Pengisian (persis LaboranCompetencyPage) */}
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

          {/* Tabs Row (Dosen Pengajar & Dosen Wali) */}
          <div className="flex items-center gap-2.5 mb-5">
            <button
              type="button"
              onClick={() => {
                setActiveTab('pengajar');
                setSearchQuery('');
              }}
              className={`h-[40px] px-5 text-[13.5px] font-bold rounded-[9px] transition-all cursor-pointer ${
                activeTab === 'pengajar'
                  ? 'bg-navy text-white shadow-xs'
                  : 'bg-white border border-line text-ink hover:bg-slate/5'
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
              className={`h-[40px] px-5 text-[13.5px] font-bold rounded-[9px] transition-all cursor-pointer ${
                activeTab === 'wali'
                  ? 'bg-navy text-white shadow-xs'
                  : 'bg-white border border-line text-ink hover:bg-slate/5'
              }`}
            >
              Dosen Wali
            </button>
          </div>

          {/* ======================= TAB 1: DOSEN PENGAJAR ======================= */}
          {activeTab === 'pengajar' && (
            <>
              {/* Petunjuk Skala Penilaian (persis Laboran) */}
              <CompetencyScaleGuide />

              {/* Header Langkah Program Studi (persis Laboran) */}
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
                        pillColor = 'bg-navy border-navy text-white shadow-xs';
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

              {/* Search & Semester Filter Row (persis Laboran) */}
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

                <div
                  className="relative min-w-[190px]"
                  ref={semesterDropdownRef}
                >
                  <button
                    type="button"
                    onClick={() => setIsSemesterDropdownOpen((prev) => !prev)}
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
                        const isSelected =
                          selectedSemesterFilter === opt.value;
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

              {/* Table Card (persis LaboranCompetencyPage) */}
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
                              {periodCoursesForProdi.length === 0
                                ? `Belum ada data mata kuliah untuk program studi ${activeProdi} pada semester ${selectedSemester}.`
                                : `Tidak ada data mata kuliah yang cocok dengan filter atau pencarian pada semester ${selectedSemester}.`}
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
                            hasPrevious &&
                            String(c.score) === String(c.previousScore);
                          const isModifiedFromPrevious =
                            hasPrevious &&
                            String(c.score ?? '') !== String(c.previousScore);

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

                              {/* Mata kuliah + popover deskripsi klik-buka */}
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

                              {/* NILAI (0-8) */}
                              <td className="py-4 px-6">
                                <div className="space-y-1.5 max-w-[280px]">
                                  <div className="relative">
                                    <select
                                      value={c.score ?? ''}
                                      disabled={isReadOnly}
                                      onChange={(e) =>
                                        handlePengajarScoreChange(
                                          c.id,
                                          e.target.value
                                        )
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
                                        <option
                                          key={opt.value}
                                          value={opt.value}
                                        >
                                          {opt.label}
                                        </option>
                                      ))}
                                    </select>
                                    <ChevronDown
                                      size={16}
                                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate pointer-events-none"
                                    />
                                  </div>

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

                              {/* Status Badge */}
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
            </>
          )}

          {/* ======================= TAB 2: DOSEN WALI ======================= */}
          {activeTab === 'wali' && (
            <div className="mb-6">
              {isLoading ? (
                <div className="bg-white border border-line rounded-[14px] p-12 text-center text-slate text-[14px] shadow-2xs">
                  Memuat data aspek dosen wali...
                </div>
              ) : (
                <>
                  <p className="text-[13px] text-slate font-medium mb-4">
                    Pilih satu level yang paling menggambarkan kemampuanmu sebagai dosen wali untuk tiap aspek (1 = terendah, 5 = tertinggi).
                  </p>

                  <div className="space-y-4">
                    {ADVISOR_ASPECT_ITEMS.map((aspect) => {
                      const currentVal = waliScores[aspect.letter];
                      const isFilled =
                        currentVal !== null &&
                        currentVal !== undefined &&
                        currentVal !== '';
                      const badgeStatus = isFilled ? 'Terisi' : 'Belum diisi';

                      return (
                        <div
                          key={aspect.id}
                          className="border border-line rounded-[14px] p-4 sm:p-5 bg-white shadow-2xs"
                        >
                          <div className="flex items-center justify-between pb-3.5 mb-3 border-b border-line/60">
                            <div className="flex items-center gap-3">
                              <span className="w-7 h-7 rounded-[8px] bg-tint border border-royal-blue/25 text-royal-blue font-bold text-xs flex items-center justify-center shrink-0">
                                {aspect.letter}
                              </span>
                              <h4 className="font-bold text-[14px] sm:text-[15px] text-navy">
                                {aspect.title}
                              </h4>
                            </div>
                            <span
                              className={`inline-flex px-3.5 py-1 text-[12px] font-semibold rounded-full min-w-[96px] justify-center ${getProdiStatusBadgeClass(
                                badgeStatus
                              )}`}
                            >
                              {badgeStatus}
                            </span>
                          </div>

                          <div className="space-y-2.5 pl-0.5">
                            {aspect.options.map((opt) => {
                              const isSelected =
                                String(currentVal ?? '') === String(opt.level);
                              return (
                                <label
                                  key={opt.level}
                                  className={`flex items-center gap-3 select-none text-[13px] sm:text-[14px] text-ink ${
                                    isReadOnly
                                      ? 'cursor-not-allowed opacity-75'
                                      : 'cursor-pointer group'
                                  }`}
                                >
                                  <div
                                    className={`w-[18px] h-[18px] rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                                      isSelected
                                        ? 'border-royal-blue bg-royal-blue'
                                        : 'border-slate/50 bg-white group-hover:border-royal-blue'
                                    }`}
                                  >
                                    {isSelected && (
                                      <div className="w-2 h-2 rounded-full bg-white" />
                                    )}
                                  </div>
                                  <span className="leading-snug">{opt.text}</span>
                                  <input
                                    type="radio"
                                    name={`aspect-${aspect.id}`}
                                    value={opt.level}
                                    disabled={isReadOnly}
                                    checked={isSelected}
                                    onChange={() =>
                                      handleWaliScoreChange(
                                        aspect.letter,
                                        opt.level
                                      )
                                    }
                                    className="sr-only"
                                  />
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Footer Progres per Prodi & Step Navigation + Draft/Kirim (satu baris tombol sejajar Laboran) */}
          <div className="bg-white border border-line rounded-[14px] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-bold text-ink leading-snug">
                {completedMandatoryCount} dari {mandatoryProdisCount} prodi wajib terisi{' '}
                <span className="text-slate font-medium text-[13px]">
                  ({prodiList.length} total prodi
                  {skippedCount > 0 ? `, ${skippedCount} dilewati` : ''} • Wali:{' '}
                  {filledWali}/{ADVISOR_ASPECT_ITEMS.length})
                </span>
              </p>
              <p className="text-[12px] text-slate mt-0.5 font-normal leading-snug">
                {isReadOnly
                  ? 'Batas pengisian telah lewat. Formulir dalam mode hanya baca.'
                  : 'Kirim aktif di langkah terakhir setelah semua prodi wajib dan aspek dosen wali terisi.'}
              </p>
            </div>

            <div className="flex flex-wrap lg:flex-nowrap items-center justify-start lg:justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isReadOnly || isSubmitting}
                className={`h-[42px] px-4 border rounded-[10px] font-bold text-[13px] sm:text-[14px] whitespace-nowrap shrink-0 transition-all focus:outline-none focus:ring-2 ${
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
                className={`h-[42px] px-4 border rounded-[10px] font-semibold text-[13px] sm:text-[14px] whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-all focus:outline-none focus:ring-2 focus:ring-royal-blue ${
                  safeStepIndex === 0
                    ? 'border-line text-slate/40 bg-disabled-bg cursor-not-allowed'
                    : 'border-line bg-white text-ink hover:bg-slate/5 cursor-pointer'
                }`}
              >
                <ChevronLeft size={16} className="shrink-0" />
                <span>Kembali</span>
              </button>

              {!isReadOnly && (
                <button
                  type="button"
                  onClick={handleSkipAndNext}
                  disabled={isSubmitting}
                  className="h-[42px] px-4 border border-[#D97706]/35 bg-[#FEF3C7]/60 hover:bg-[#FEF3C7] text-[#B45309] font-semibold text-[13px] sm:text-[14px] whitespace-nowrap shrink-0 rounded-[10px] inline-flex items-center gap-1.5 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber"
                >
                  <SkipForward size={15} className="shrink-0" />
                  <span>Lanjut tanpa mengisi</span>
                </button>
              )}

              {!isLastStep ? (
                <button
                  type="button"
                  onClick={handleGoNext}
                  className="h-[42px] px-5 bg-royal-blue hover:bg-[#153eb5] text-white font-bold text-[13px] sm:text-[14px] whitespace-nowrap shrink-0 rounded-[10px] inline-flex items-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-royal-blue"
                >
                  <span>Lanjut</span>
                  <ChevronRight size={16} className="shrink-0" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!canSubmit}
                  className={`h-[42px] px-6 rounded-[10px] font-bold text-[13px] sm:text-[14px] whitespace-nowrap shrink-0 transition-all focus:outline-none focus:ring-2 ${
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
        </div>
      </main>

      {/* Modal Konfirmasi Pengiriman */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-[16px] max-w-md w-full p-6 shadow-2xl border border-line animate-scale-up">
            <div className="flex items-center gap-3 text-amber-600 mb-3">
              <AlertCircle size={24} />
              <h4 className="text-lg font-bold text-navy">
                Konfirmasi Pengiriman
              </h4>
            </div>
            <p className="text-sm text-slate mb-5 leading-relaxed">
              Masih terdapat isian yang belum lengkap ({completedMandatoryCount} dari{' '}
              {mandatoryProdisCount} prodi wajib terisi, Dosen Wali: {filledWali}/
              {ADVISOR_ASPECT_ITEMS.length}). Apakah Anda yakin ingin mengirim penilaian sekarang?
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="h-[38px] px-4 border border-line rounded-[9px] text-[13px] font-semibold text-ink hover:bg-slate/5 cursor-pointer"
              >
                Kembali Lengkapi
              </button>
              <button
                type="button"
                onClick={confirmSubmit}
                className="h-[38px] px-5 bg-royal-blue hover:bg-[#153eb5] rounded-[9px] text-[13px] font-bold text-white shadow-xs cursor-pointer"
              >
                Tetap Kirim
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification (sama dengan LaboranCompetencyPage) */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
};

export default BerandaDosen;
