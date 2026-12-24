import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  CheckCircle2,
  Info,
  CalendarClock,
  Lock,
  Search,
  SkipForward
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NavbarProfileButton from '../components/common/NavbarProfileButton';
import PageHeader from '../components/common/PageHeader';
import CompetencyScaleGuide from '../components/laboran/CompetencyScaleGuide';
import CompetencyPeriodHeaderActions from '../components/competency/CompetencyPeriodHeaderActions';
import ProdiStepNavigator from '../components/competency/ProdiStepNavigator';
import Toast from '../components/common/Toast';
import { getUserInitials, getUserPageSubtitle } from '../utils/userDisplay';
import logo from '../assets/logo.png';
import {
  ACTIVE_COMPETENCY_PERIOD,
  SCORE_OPTIONS,
  getAllowedSemestersForProdi,
  getPeriodDeadlineInfo,
  getLaboranProdis,
  getCourseRowStatus,
  getProdiStepSummary
} from '../constants/laboranCompetencyConstants';
import {
  ADVISOR_ASPECTS,
  extractJurusanFromUnit
} from '../constants/competencyConstants';
import {
  fetchDosenCompetencyPeriod,
  applyPreviousDosenCompetencies,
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

const getRowStatusBadgeClass = (status) => {
  if (status === 'Terisi') {
    return 'bg-success-bg text-success-text';
  }
  if (status === 'Dilewati') {
    return 'bg-[#FEF3C7] text-[#B45309]';
  }
  return 'bg-[#FEE4E2] text-danger';
};

const applyCourseScoreToMatrix = (matrix, targetProdi, targetCourse, newScore) => {
  const updated = {};
  const isClearing = newScore === '';
  const groupId = !isClearing ? targetCourse?.equivalenceGroupId : null;

  for (const [prodiName, list] of Object.entries(matrix || {})) {
    updated[prodiName] = (list || []).map((c) => {
      const isDirectTarget = prodiName === targetProdi && c.id === targetCourse.id;
      const isGroupSibling =
        groupId && c.equivalenceGroupId && c.equivalenceGroupId === groupId;

      if (!isDirectTarget && !isGroupSibling) {
        return c;
      }

      if (isClearing) {
        return {
          ...c,
          score: null,
          skipped: false,
          fromPrevious: false
        };
      }

      return {
        ...c,
        score: newScore,
        skipped: false,
        fromPrevious: false
      };
    });
  }

  return updated;
};

const BerandaDosen = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fallbackJurusan =
    user?.jurusan || extractJurusanFromUnit(user?.unit || user?.prodi);

  // Periode aktif dikunci dari sistem (ditampilkan sebagai teks)
  const [selectedTahun, setSelectedTahun] = useState(
    ACTIVE_COMPETENCY_PERIOD.academicYear
  );
  const [selectedSemester, setSelectedSemester] = useState(
    ACTIVE_COMPETENCY_PERIOD.semester
  );
  const [currentStep, setCurrentStep] = useState(0);

  // Data dari backend MySQL
  const [dosenProfile, setDosenProfile] = useState(null);
  const [prodiList, setProdiList] = useState(() =>
    getLaboranProdis(fallbackJurusan)
  );
  const [coursesByProdi, setCoursesByProdi] = useState({});
  const [visitedProdis, setVisitedProdis] = useState({});
  const [previousPeriodInfo, setPreviousPeriodInfo] = useState({ hasData: false });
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
  const [isCopyingPrevious, setIsCopyingPrevious] = useState(false);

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

  // Read-only course description popover
  const [activeCourseDesc, setActiveCourseDesc] = useState(null);
  const descPopoverRef = useRef(null);

  // Toast
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const applyServerPayload = useCallback((data) => {
    if (data.activePeriod) {
      setSelectedTahun(data.activePeriod.academicYear || '2026/2027');
      setSelectedSemester(data.activePeriod.semester || 'Ganjil');
    }
    setDosenProfile(data.dosenProfile || null);
    if (Array.isArray(data.prodis) && data.prodis.length > 0) {
      setProdiList(data.prodis);
    }
    setCoursesByProdi(data.coursesByProdi || {});
    setVisitedProdis(data.visitedProdis || {});
    setPreviousPeriodInfo(data.previousPeriodInfo || { hasData: false });
    if (data.waliScores) {
      setWaliScores({
        A: data.waliScores?.A ?? null,
        B: data.waliScores?.B ?? null,
        C: data.waliScores?.C ?? null,
        D: data.waliScores?.D ?? null,
        E: data.waliScores?.E ?? null,
        F: data.waliScores?.F ?? null
      });
    }
    setSubmittedAt(data.submittedAt || null);
    setServerDeadlineInfo(data.deadlineInfo || null);
  }, []);

  // Ambil data kompetensi Dosen dari API MySQL saat mount
  useEffect(() => {
    let isCancelled = false;

    fetchDosenCompetencyPeriod()
      .then((data) => {
        if (isCancelled) return;
        applyServerPayload(data);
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
  }, [applyServerPayload]);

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

  const handleUsePreviousPeriod = async () => {
    if (isReadOnly || isCopyingPrevious || !previousPeriodInfo?.hasData) return;
    setIsCopyingPrevious(true);
    try {
      const res = await applyPreviousDosenCompetencies({
        academicYear: selectedTahun,
        semester: selectedSemester
      });
      applyServerPayload(res);
      showToast(
        res.message ||
          `Data semester ${selectedSemester.toLowerCase()} sebelumnya berhasil diterapkan.`
      );
    } catch (err) {
      showToast(
        err?.message || 'Gagal mengambil data semester sebelumnya.',
        'error'
      );
    } finally {
      setIsCopyingPrevious(false);
    }
  };

  const handlePengajarScoreChange = (course, newScore) => {
    if (isReadOnly) return;
    setCoursesByProdi((prev) =>
      applyCourseScoreToMatrix(prev, activeProdi, course, newScore)
    );
  };

  const handleWaliScoreChange = (aspectLetter, level) => {
    if (isReadOnly) return;
    setWaliScores((prev) => ({
      ...prev,
      [aspectLetter]: level
    }));
  };

  // Mata kuliah prodi aktif yang sesuai semester berjalan dan jenjang prodi
  const periodCoursesForProdi = useMemo(() => {
    if (!activeProdi) return [];
    return (coursesByProdi[activeProdi] || []).filter((c) =>
      isCourseInSemester(c, selectedSemester, activeProdi)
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

  const allowedSemestersForActiveProdi = getAllowedSemestersForProdi(
    activeProdi,
    selectedSemester
  );
  const semesterFilterOptions = [
    { value: 'all', label: 'Semua Semester' },
    ...allowedSemestersForActiveProdi.map((sem) => ({
      value: String(sem),
      label: `Semester ${sem}`
    }))
  ];

  // Status & warna tombol nomor prodi
  const prodiSummaries = prodiList.map((prodiName) => {
    const list = (coursesByProdi[prodiName] || []).filter((c) =>
      isCourseInSemester(c, selectedSemester, prodiName)
    );
    return {
      name: prodiName,
      ...getProdiStepSummary(list, Boolean(visitedProdis[prodiName]))
    };
  });

  const activeProdiSummary =
    prodiSummaries[safeStepIndex] || {
      total: 0,
      filled: 0,
      skipped: 0,
      empty: 0,
      color: 'white'
    };

  const greenCount = prodiSummaries.filter((p) => p.color === 'green').length;
  const yellowCount = prodiSummaries.filter((p) => p.color === 'yellow').length;
  const redCount = prodiSummaries.filter((p) => p.color === 'red').length;
  const whiteCount = prodiSummaries.filter((p) => p.color === 'white').length;

  const filledWali = ADVISOR_ASPECT_ITEMS.filter((a) => {
    const val = waliScores[a.letter];
    return val !== null && val !== undefined && val !== '';
  }).length;
  const allWaliFilled = filledWali === ADVISOR_ASPECT_ITEMS.length;

  // Kirim hanya aktif di langkah terakhir jika tidak ada prodi Putih atau Merah (dan aspek wali lengkap)
  const canSubmit =
    !isReadOnly &&
    !isSubmitting &&
    prodiList.length > 0 &&
    whiteCount === 0 &&
    redCount === 0 &&
    allWaliFilled;

  const resetStepFilters = () => {
    setSearchQuery('');
    setSelectedSemesterFilter('all');
    setActiveCourseDesc(null);
  };

  const handleGoPrev = () => {
    if (safeStepIndex > 0) {
      setCurrentStep(safeStepIndex - 1);
      resetStepFilters();
    }
  };

  const persistDraftSilently = async (nextMatrix, nextVisited) => {
    try {
      const res = await saveDraftDosenCompetencies({
        academicYear: selectedTahun,
        semester: selectedSemester,
        coursesByProdi: nextMatrix,
        visitedProdis: nextVisited,
        waliScores
      });
      applyServerPayload(res);
    } catch {
      // Tetap lanjutkan navigasi UI; pengguna dapat menyimpan lewat "Simpan draf"
    }
  };

  const handleGoNext = async () => {
    const nextVisited = {
      ...visitedProdis,
      [activeProdi]: true
    };
    setVisitedProdis(nextVisited);

    if (safeStepIndex < prodiList.length - 1) {
      setCurrentStep(safeStepIndex + 1);
      resetStepFilters();
    }

    if (!isReadOnly) {
      await persistDraftSilently(coursesByProdi, nextVisited);
    }
  };

  // Lanjut tanpa mengisi: hanya mata kuliah yang MASIH KOSONG menjadi Dilewati (score '0', skipped true).
  const handleSkipAndNext = async () => {
    if (isReadOnly) return;

    const currentProdiCourses = coursesByProdi[activeProdi] || [];
    let skippedAdded = 0;

    const updatedProdiCourses = currentProdiCourses.map((c) => {
      if (!isCourseInSemester(c, selectedSemester, activeProdi)) return c;
      if (getCourseRowStatus(c) === 'Belum diisi') {
        skippedAdded += 1;
        return {
          ...c,
          score: '0',
          skipped: true,
          fromPrevious: false
        };
      }
      return c;
    });

    const nextMatrix = {
      ...coursesByProdi,
      [activeProdi]: updatedProdiCourses
    };
    const nextVisited = {
      ...visitedProdis,
      [activeProdi]: true
    };

    setCoursesByProdi(nextMatrix);
    setVisitedProdis(nextVisited);

    if (safeStepIndex < prodiList.length - 1) {
      setCurrentStep(safeStepIndex + 1);
      resetStepFilters();
    }

    await persistDraftSilently(nextMatrix, nextVisited);
    showToast(
      skippedAdded > 0
        ? `${skippedAdded} mata kuliah kosong di ${activeProdi} ditandai Dilewati.`
        : `Semua mata kuliah di ${activeProdi} sudah memiliki status.`
    );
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
      const res = await saveDraftDosenCompetencies({
        academicYear: selectedTahun,
        semester: selectedSemester,
        coursesByProdi,
        visitedProdis,
        waliScores
      });
      applyServerPayload(res);
      showToast('Draf matriks kompetensi berhasil disimpan.');
    } catch (err) {
      showToast(err?.message || 'Gagal menyimpan draf.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    if (!isLastStep || !canSubmit) return;
    setIsSubmitting(true);
    try {
      const res = await submitDosenCompetencies({
        academicYear: selectedTahun,
        semester: selectedSemester,
        coursesByProdi,
        visitedProdis,
        waliScores
      });
      applyServerPayload(res);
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
  const lecturerInitials = getUserInitials(lecturerName, 'DS');
  const lecturerDisplayUser = {
    ...(user || {}),
    name: lecturerName,
    role: user?.role || 'Dosen',
    prodi: dosenProfile?.prodi || user?.prodi || '',
    jurusan: dosenProfile?.jurusan || user?.jurusan || fallbackJurusan
  };

  return (
    <div className="min-h-screen bg-ice text-ink font-sans flex flex-col selection:bg-amber selection:text-amber-ink pt-[74px]">
      {/* Fixed Top Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-navy text-white border-b border-white/10 h-[74px]">
        <div className="w-full px-4 sm:px-8 h-full flex items-center justify-between">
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

          <div className="relative" ref={profileDropdownRef}>
            <NavbarProfileButton
              initials={lecturerInitials}
              isOpen={isProfileOpen}
              onClick={() => setIsProfileOpen((prev) => !prev)}
            />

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
                    className="w-full flex items-center justify-center gap-2 bg-[#FEE4E2] hover:bg-[#FECDCA] text-danger font-semibold py-2.5 px-4 rounded-[10px] text-[14px] transition-colors focus:outline-none focus:ring-2 focus:ring-danger cursor-pointer"
                    role="menuitem"
                  >
                    <LogOut size={16} strokeWidth={2.2} />
                    <span>Keluar</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 px-4 sm:px-8 py-8">
        <div className="max-w-[1140px] mx-auto animate-page-enter">
          {/* Title, Periode Aktif Text & Gunakan Data Sebelumnya */}
          <PageHeader
            title="Matriks Kompetensi Saya"
            subtitle={getUserPageSubtitle(lecturerDisplayUser, 'Dosen')}
            className="mb-5"
            actions={
              <CompetencyPeriodHeaderActions
                academicYear={selectedTahun}
                semester={selectedSemester}
                previousPeriodInfo={previousPeriodInfo}
                isReadOnly={isReadOnly}
                isCopyingPrevious={isCopyingPrevious}
                onUsePrevious={handleUsePreviousPeriod}
              />
            }
          />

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
                    — Anda dapat melewati mata kuliah kosong di luar bidang Anda.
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
              <CompetencyScaleGuide />

              <ProdiStepNavigator
                safeStepIndex={safeStepIndex}
                prodiList={prodiList}
                activeProdi={activeProdi}
                activeProdiSummary={activeProdiSummary}
                prodiSummaries={prodiSummaries}
                onSelectStep={(idx) => {
                  setCurrentStep(idx);
                  resetStepFilters();
                }}
              />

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

              {/* Table Card */}
              <div className="w-full bg-white rounded-[14px] border border-line overflow-hidden shadow-2xs mb-6">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[780px]">
                    <thead>
                      <tr className="border-b border-line bg-white text-slate">
                        <th
                          scope="col"
                          className="py-3.5 px-4 text-[13px] font-bold text-center whitespace-nowrap w-14"
                        >
                          No
                        </th>
                        <th
                          scope="col"
                          className="py-3.5 px-5 text-[13px] font-bold whitespace-nowrap"
                        >
                          Kode
                        </th>
                        <th
                          scope="col"
                          className="py-3.5 px-5 text-[13px] font-bold whitespace-nowrap"
                        >
                          Mata kuliah
                        </th>
                        <th
                          scope="col"
                          className="py-3.5 px-5 text-[13px] font-bold text-center whitespace-nowrap"
                        >
                          Semester
                        </th>
                        <th
                          scope="col"
                          className="py-3.5 px-5 text-[13px] font-bold text-center whitespace-nowrap"
                        >
                          SKS
                        </th>
                        <th
                          scope="col"
                          className="py-3.5 px-5 text-[13px] font-bold whitespace-nowrap min-w-[270px]"
                        >
                          NILAI (0–8)
                        </th>
                        <th
                          scope="col"
                          className="py-3.5 px-5 text-[13px] font-bold text-center whitespace-nowrap"
                        >
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/70">
                      {isLoading ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="py-12 text-center text-slate text-[14px]"
                          >
                            Memuat data mata kuliah...
                          </td>
                        </tr>
                      ) : filteredCourses.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-slate">
                            <p className="text-[14px] font-medium text-slate">
                              {periodCoursesForProdi.length === 0
                                ? `Belum ada data mata kuliah untuk program studi ${activeProdi} pada semester ${selectedSemester}.`
                                : `Tidak ada data mata kuliah yang cocok dengan filter atau pencarian pada semester ${selectedSemester}.`}
                            </p>
                          </td>
                        </tr>
                      ) : (
                        filteredCourses.map((c, index) => {
                          const rowStatus = getCourseRowStatus(c);
                          const isFilled = rowStatus === 'Terisi';
                          const isSkippedRow = rowStatus === 'Dilewati';
                          const selectValue = isSkippedRow
                            ? '__skipped__'
                            : c.score ?? '';

                          const isDescOpen = activeCourseDesc?.id === c.id;
                          const isNearBottom =
                            index >= Math.max(0, filteredCourses.length - 2);

                          return (
                            <tr
                              key={c.id || c.code}
                              className="hover:bg-slate/5 transition-colors duration-150"
                            >
                              {/* No */}
                              <td className="py-4 px-4 text-[14px] text-center font-semibold text-slate whitespace-nowrap">
                                {index + 1}
                              </td>

                              {/* Kode */}
                              <td className="py-4 px-5 text-[14px] font-semibold text-ink whitespace-nowrap">
                                {c.code}
                              </td>

                              {/* Mata kuliah + popover deskripsi + Sama dengan */}
                              <td className="py-4 px-5 text-[14px] text-ink font-semibold">
                                <div>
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

                                  {Array.isArray(c.equivalentProdis) &&
                                    c.equivalentProdis.length > 0 && (
                                      <p className="text-[11.5px] font-medium text-royal-blue mt-0.5">
                                        Sama dengan: {c.equivalentProdis.join(', ')}
                                      </p>
                                    )}
                                </div>
                              </td>

                              {/* Semester */}
                              <td className="py-4 px-5 text-[14px] text-slate text-center font-medium">
                                {c.semester}
                              </td>

                              {/* SKS */}
                              <td className="py-4 px-5 text-[14px] text-slate text-center font-medium">
                                {c.sks}
                              </td>

                              {/* NILAI (0-8) */}
                              <td className="py-4 px-5">
                                <div className="space-y-1.5 max-w-[280px]">
                                  <div className="relative">
                                    <select
                                      value={selectValue}
                                      disabled={isReadOnly}
                                      onChange={(e) =>
                                        handlePengajarScoreChange(
                                          c,
                                          e.target.value
                                        )
                                      }
                                      className={`w-full h-[38px] border border-line rounded-[8px] pl-3 pr-8 text-[13px] appearance-none transition-colors shadow-2xs focus:outline-none focus:border-royal-blue focus:ring-1 focus:ring-royal-blue ${
                                        isReadOnly
                                          ? 'bg-disabled-bg text-slate cursor-not-allowed'
                                          : isFilled
                                            ? 'bg-white text-ink font-semibold cursor-pointer hover:border-slate/40'
                                            : isSkippedRow
                                              ? 'bg-[#FEF3C7]/35 text-[#B45309] font-semibold cursor-pointer hover:border-slate/40'
                                              : 'bg-white text-slate font-normal cursor-pointer hover:border-slate/40'
                                      }`}
                                    >
                                      <option value="">Pilih nilai</option>
                                      {isSkippedRow && (
                                        <option value="__skipped__" hidden>
                                          0 - Tidak tahu
                                        </option>
                                      )}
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

                                  {c.fromPrevious && !isSkippedRow && (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-tint text-royal-blue text-[11px] font-semibold">
                                      Dari semester lalu
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* Status Badge */}
                              <td className="py-4 px-5 text-center whitespace-nowrap">
                                <span
                                  className={`inline-flex px-3.5 py-1 text-[12px] font-semibold rounded-full min-w-[96px] justify-center ${getRowStatusBadgeClass(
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
                              className={`inline-flex px-3.5 py-1 text-[12px] font-semibold rounded-full min-w-[96px] justify-center ${getRowStatusBadgeClass(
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

          {/* Footer Progres per Prodi & Step Navigation + Draft/Kirim */}
          <div className="bg-white border border-line rounded-[14px] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-bold text-ink leading-snug">
                {greenCount + yellowCount} dari {prodiList.length} program studi selesai{' '}
                <span className="text-slate font-medium text-[13px]">
                  ({greenCount} Hijau • {yellowCount} Kuning • {redCount} Merah • {whiteCount} Putih • Wali:{' '}
                  {filledWali}/{ADVISOR_ASPECT_ITEMS.length})
                </span>
              </p>
              <p className="text-[12px] text-slate mt-0.5 font-normal leading-snug">
                {isReadOnly
                  ? 'Batas pengisian telah lewat. Formulir dalam mode hanya baca.'
                  : 'Kirim aktif di langkah terakhir setelah tidak ada program studi berwarna Putih atau Merah dan aspek dosen wali terisi.'}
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

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
};

export default BerandaDosen;
