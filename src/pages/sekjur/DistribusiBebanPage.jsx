import React, { useState, useMemo } from 'react';
import { Download, Upload, Plus, Check, Pencil, Lightbulb } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import SekjurNavbar from '../../components/sekjur/SekjurNavbar';
import SekjurSidebar from '../../components/sekjur/SekjurSidebar';
import SekjurFilterBar from '../../components/sekjur/SekjurFilterBar';
import AssignDosenKelasDialog from '../../components/sekjur/AssignDosenKelasDialog';
import DistribusiImportDialog from '../../components/sekjur/DistribusiImportDialog';
import Toast from '../../components/common/Toast';
import {
  CLASS_KEYS,
  REGULAR_CLASS_KEYS,
  LECTURER_DIRECTORY,
  LECTURER_NAME_MAP,
  getClassDisplayLabel,
  getCourseTotalJam,
  getCourseSlotConfig,
  validateSlotAssignment,
  loadStoredDistribusiState,
  saveDistribusiState,
  isClassFilled,
  hasAnyAssignedInClass,
  calculateLecturerLoadRecap,
  exportDistribusiBebanToExcel,
  applyDistribusiImport
} from '../../components/sekjur/distribusiBebanUtils';
import { isSameProdi } from '../../components/sekjur/pemetaanDosenWaliUtils';
import {
  extractJurusanFromUnit,
  getProdiByJurusan
} from '../../constants/competencyConstants';

const WORKFLOW_STEPS = [
  { id: 1, title: 'Beban disusun', desc: 'Sekjur' },
  { id: 2, title: 'Review analisis gap', desc: 'Kajur' },
  { id: 3, title: 'Rapat jurusan', desc: 'Offline' },
  { id: 4, title: 'Hasil ditetapkan', desc: 'Sekjur menginput hasil rapat' }
];

const SlotRow = ({
  slotType,
  lecturerCode,
  koordCode,
  classKey,
  courseName,
  onSelectSlot
}) => {
  const isTeori = slotType === 'teori';
  const slotLabel = isTeori ? 'Teori' : 'Praktikum';
  const isKoord = Boolean(lecturerCode && koordCode && lecturerCode === koordCode);
  const classLabel = getClassDisplayLabel(classKey);

  return (
    <div className="flex items-center justify-between gap-2 min-w-[128px]">
      <span
        className={`text-[10.5px] font-bold px-1.5 py-0.5 rounded-[5px] shrink-0 ${
          isTeori
            ? 'text-[#1B4FD8] bg-[#EFF4FF]'
            : 'text-[#854D0E] bg-[#FEF9C3]/80'
        }`}
      >
        {slotLabel}
      </span>

      {lecturerCode ? (
        <button
          type="button"
          onClick={onSelectSlot}
          title={`${lecturerCode} — ${
            LECTURER_NAME_MAP[lecturerCode] || lecturerCode
          } (Klik untuk ganti dosen ${slotLabel} ${classLabel})`}
          aria-label={`Ganti dosen ${slotLabel} ${courseName} ${classLabel}`}
          className={`h-6 px-2 rounded-[6px] text-[11.5px] font-bold border inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0 ${
            isKoord
              ? 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E] hover:bg-[#FDE68A]'
              : 'bg-[#EEF4FF] border-[#C7D7FE] text-[#1E3A8A] hover:bg-[#DDE7FF]'
          }`}
        >
          <span>{lecturerCode}</span>
          <Pencil size={10} className="opacity-65" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onSelectSlot}
          title={`Pilih dosen ${slotLabel} ${classLabel}`}
          aria-label={`Pilih dosen ${slotLabel} ${courseName} ${classLabel}`}
          className="h-6 px-2.5 border border-dashed border-[#CBD5E1] hover:border-[#1B4FD8] hover:text-[#1B4FD8] hover:bg-[#EEF4FF]/60 rounded-[6px] text-[#64748B] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <Plus size={12} strokeWidth={2.3} />
        </button>
      )}
    </div>
  );
};

const DistribusiBebanPage = () => {
  const { user } = useAuth();
  const userName = user?.name || 'Qeysha Nadine';
  const userNik = user?.nik || user?.nip || 'sekjur123';
  const userRole =
    user?.role === 'Sekjur' || !user ? 'Sekretaris Jurusan' : user.role;
  const userJurusan =
    user?.jurusan || extractJurusanFromUnit(user?.unit || user?.prodi);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('beban');

  // Top Header Filters
  const [selectedTahun, setSelectedTahun] = useState('2026/2027');
  const [selectedSemester, setSelectedSemester] = useState('Ganjil');
  const [selectedProdi, setSelectedProdi] = useState(
    () =>
      getProdiByJurusan(
        user?.jurusan || extractJurusanFromUnit(user?.unit || user?.prodi)
      )[0] || 'D3 Teknik Informatika'
  );

  // Hydrate persisted state cleanly
  const [initialSaved] = useState(() => loadStoredDistribusiState());
  const [currentStep, setCurrentStep] = useState(initialSaved.currentStep);
  const [courses, setCourses] = useState(initialSaved.courses);

  // Table Filters & Tabs
  const [activeTab, setActiveTab] = useState('classes'); // 'classes' | 'recap'
  const [searchQuery, setSearchQuery] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('Semua');

  // Edit Dialog State: { mode: 'slot' | 'koordinator', courseId, classKey?, slotType? }
  const [editingTarget, setEditingTarget] = useState(null);
  const [isImportOpen, setIsImportOpen] = useState(false);

  // Toast State
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const isPeriodActive =
    selectedTahun === '2026/2027' && selectedSemester === 'Ganjil';

  const currentCourses = useMemo(() => {
    if (!isPeriodActive) return [];
    if (selectedProdi === 'Semua Prodi') return courses;
    return courses.filter((c) => isSameProdi(c.prodi, selectedProdi));
  }, [courses, selectedProdi, isPeriodActive]);

  const availableSemesters = useMemo(
    () =>
      Array.from(new Set(currentCourses.map((c) => c.semester))).sort(
        (a, b) => a - b
      ),
    [currentCourses]
  );

  const filteredCourses = useMemo(() => {
    return currentCourses.filter((course) => {
      if (
        semesterFilter !== 'Semua' &&
        String(course.semester) !== String(semesterFilter)
      ) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchName = course.name.toLowerCase().includes(q);
        const matchCode = course.code.toLowerCase().includes(q);
        if (!matchName && !matchCode) return false;
      }

      return true;
    });
  }, [currentCourses, semesterFilter, searchQuery]);

  // Summary Card Metrics
  const summaryStats = useMemo(() => {
    const totalCourses = currentCourses.length;
    let filledABCD = 0;
    let unfilledE = 0;
    const uniqueLecturers = new Set();

    currentCourses.forEach((course) => {
      const { hasTeori, hasPraktik } = getCourseSlotConfig(course);
      if (course.koord) uniqueLecturers.add(course.koord);

      REGULAR_CLASS_KEYS.forEach((cls) => {
        const clsData = course.classes?.[cls];
        if (isClassFilled(course, clsData)) {
          filledABCD += 1;
        }
      });

      CLASS_KEYS.forEach((cls) => {
        const clsData = course.classes?.[cls];
        if (hasTeori && clsData?.teori) uniqueLecturers.add(clsData.teori);
        if (hasPraktik && clsData?.praktik) uniqueLecturers.add(clsData.praktik);
      });

      if (!hasAnyAssignedInClass(course, course.classes?.E)) {
        unfilledE += 1;
      }
    });

    return {
      totalCourses,
      filledABCD,
      totalABCD: totalCourses * REGULAR_CLASS_KEYS.length,
      lecturersCount: uniqueLecturers.size,
      unfilledE
    };
  }, [currentCourses]);

  // Live SKS per-slot Rekapitulasi Beban per Dosen (mengikuti filter semester & pencarian)
  const semesterFilteredCourses = useMemo(() => {
    if (semesterFilter === 'Semua') return currentCourses;
    return currentCourses.filter(
      (course) => String(course.semester) === String(semesterFilter)
    );
  }, [currentCourses, semesterFilter]);

  const lecturerLoadRecap = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return calculateLecturerLoadRecap(semesterFilteredCourses);
    }

    const matchingCourses = semesterFilteredCourses.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );

    if (matchingCourses.length > 0) {
      return calculateLecturerLoadRecap(matchingCourses);
    }

    return calculateLecturerLoadRecap(semesterFilteredCourses).filter(
      (item) =>
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q)
    );
  }, [semesterFilteredCourses, searchQuery]);

  const maxLoadSks = useMemo(() => {
    if (lecturerLoadRecap.length === 0) return 16;
    return Math.max(16, ...lecturerLoadRecap.map((l) => l.totalSks));
  }, [lecturerLoadRecap]);

  const activeEditingCourse = useMemo(() => {
    if (!editingTarget) return null;
    return courses.find((c) => c.id === editingTarget.courseId) || null;
  }, [courses, editingTarget]);

  // Handlers
  const handleProdiChange = (newProdi) => {
    setSelectedProdi(newProdi);
    setSemesterFilter('Semua');
    setSearchQuery('');
  };

  const handleSaveDraf = () => {
    try {
      saveDistribusiState(courses, currentStep);
      showToast('Draf distribusi beban pengajar berhasil disimpan!');
    } catch {
      showToast('Gagal menyimpan draf distribusi beban.', 'error');
    }
  };

  const handleAjukanKajur = () => {
    if (currentCourses.length === 0) {
      showToast('Tidak ada data mata kuliah untuk diajukan pada periode ini.', 'error');
      return;
    }
    const nextStep = currentStep < 2 ? 2 : currentStep;
    setCurrentStep(nextStep);
    try {
      saveDistribusiState(courses, nextStep);
    } catch {
      // ignore storage quota errors
    }
    showToast('Usulan distribusi beban pengajar berhasil diajukan ke Kajur!');
  };

  const handleApplyRecommendation = () => {
    if (currentCourses.length === 0) {
      showToast('Tidak ada data mata kuliah pada periode ini.', 'error');
      return;
    }

    const activeCourseIds = new Set(currentCourses.map((c) => c.id));
    let updatedCount = 0;

    const nextCourses = courses.map((course) => {
      if (!activeCourseIds.has(course.id)) return course;

      const { hasTeori, hasPraktik } = getCourseSlotConfig(course);
      const currentE = course.classes?.E || { teori: null, praktik: null };
      const recE = course.recommendedE || {};

      let nextTeori = currentE.teori;
      let nextPraktik = currentE.praktik;

      if (hasTeori && !nextTeori) {
        const candidate = recE.teori || course.koord;
        if (candidate) {
          const v = validateSlotAssignment({
            course,
            classKey: 'E',
            slotType: 'teori',
            lecturerCode: candidate
          });
          if (v.valid) {
            nextTeori = v.lecturerCode;
            updatedCount += 1;
          }
        }
      }

      if (hasPraktik && !nextPraktik) {
        const candidate = recE.praktik || course.koord;
        if (candidate) {
          const v = validateSlotAssignment({
            course,
            classKey: 'E',
            slotType: 'praktik',
            lecturerCode: candidate
          });
          if (v.valid) {
            nextPraktik = v.lecturerCode;
            updatedCount += 1;
          }
        }
      }

      return {
        ...course,
        classes: {
          ...course.classes,
          E: {
            teori: hasTeori ? nextTeori : null,
            praktik: hasPraktik ? nextPraktik : null
          }
        }
      };
    });

    setCourses(nextCourses);
    saveDistribusiState(nextCourses, currentStep);
    showToast(
      updatedCount > 0
        ? `Rekomendasi sistem berhasil diterapkan pada ${updatedCount} slot kelas!`
        : 'Seluruh slot Kelas E pada tampilan ini sudah terisi.'
    );
  };

  const handleSaveAssignment = (payload) => {
    const targetCourse = courses.find((c) => c.id === payload.courseId);
    if (!targetCourse) return;

    if (payload.mode === 'koordinator') {
      const nextCourses = courses.map((course) =>
        course.id === payload.courseId
          ? { ...course, koord: payload.koord || null }
          : course
      );
      setCourses(nextCourses);
      saveDistribusiState(nextCourses, currentStep);
      showToast(
        payload.koord
          ? `Koordinator ${targetCourse.code} ditetapkan ke ${payload.koord}.`
          : `Koordinator ${targetCourse.code} diatur ke belum ditetapkan.`
      );
      return;
    }

    const { courseId, classKey, slotType, lecturerCode, koord } = payload;
    const validation = validateSlotAssignment({
      course: targetCourse,
      classKey,
      slotType,
      lecturerCode
    });

    if (!validation.valid) {
      showToast(validation.error, 'error');
      return;
    }

    const nextCourses = courses.map((course) => {
      if (course.id !== courseId) return course;
      const existingCls = course.classes?.[classKey] || {
        teori: null,
        praktik: null
      };
      return {
        ...course,
        koord: koord !== undefined ? koord : course.koord,
        classes: {
          ...course.classes,
          [classKey]: {
            ...existingCls,
            [slotType]: validation.lecturerCode
          }
        }
      };
    });

    setCourses(nextCourses);
    saveDistribusiState(nextCourses, currentStep);

    const slotText = slotType === 'teori' ? 'Teori' : 'Praktikum';
    const classLabel = getClassDisplayLabel(classKey);
    showToast(
      validation.lecturerCode
        ? `Dosen ${slotText} ${classLabel} (${targetCourse.code}) berhasil disimpan!`
        : `Slot ${slotText} ${classLabel} (${targetCourse.code}) dikosongkan.`
    );
  };

  const handleExportExcel = () => {
    if (filteredCourses.length === 0) {
      showToast('Tidak ada data distribusi beban untuk diekspor.', 'error');
      return;
    }

    try {
      const exportRecap = calculateLecturerLoadRecap(filteredCourses);
      exportDistribusiBebanToExcel(filteredCourses, exportRecap, {
        selectedProdi,
        selectedTahun
      });
      showToast('Data distribusi beban pengajar berhasil diekspor ke Excel!');
    } catch {
      showToast('Gagal mengekspor data ke Excel.', 'error');
    }
  };

  const handleConfirmImport = (validItems, { allowOverwrite = false } = {}) => {
    if (!isPeriodActive) {
      showToast('Periode ini hanya bersifat arsip (baca saja).', 'error');
      return;
    }

    const { updatedCourses, appliedSlots, skippedConflicts } =
      applyDistribusiImport(courses, validItems, { allowOverwrite });

    setCourses(updatedCourses);
    saveDistribusiState(updatedCourses, currentStep);
    setIsImportOpen(false);

    if (appliedSlots === 0 && skippedConflicts > 0) {
      showToast(
        `Tidak ada slot yang diubah (${skippedConflicts} penugasan konflik dilewati karena tidak ditimpa).`,
        'error'
      );
      return;
    }

    if (skippedConflicts > 0) {
      showToast(
        `Impor berhasil: ${appliedSlots} slot penugasan diperbarui, ${skippedConflicts} konflik dilewati.`
      );
      return;
    }

    showToast(
      `Impor berhasil: ${appliedSlots} slot penugasan distribusi beban diperbarui.`
    );
  };

  return (
    <div className="min-h-screen bg-[#F3F6FB] flex flex-col font-sans text-[#0F1B33]">
      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />

      {/* Top Navbar */}
      <SekjurNavbar
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
      />

      {/* Main Layout */}
      <div className="flex-1 flex w-full relative">
        <SekjurSidebar
          isOpen={isSidebarOpen}
          activeMenu={activeMenu}
          onSelectMenu={(menuId) => setActiveMenu(menuId)}
        />

        <main className="flex-1 min-w-0 transition-all duration-300 ease-in-out pl-4 pr-6 sm:pl-6 sm:pr-10 lg:pl-8 lg:pr-12 py-6 sm:py-8 w-full">
          <div className="w-full max-w-[1240px] mx-auto space-y-5">
            {/* Page Header & Top Filter Dropdowns */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-[27px] font-bold text-[#0A2352] tracking-tight leading-tight">
                  Distribusi Beban Pengajar
                </h2>
                <p className="text-[13px] sm:text-[14px] text-[#51607A] font-medium mt-1">
                  {userName} • {userRole} {selectedProdi} • NIP {userNik}
                </p>
              </div>

              <SekjurFilterBar
                selectedTahun={selectedTahun}
                onTahunChange={setSelectedTahun}
                selectedSemester={selectedSemester}
                onSemesterChange={setSelectedSemester}
                selectedProdi={selectedProdi}
                onProdiChange={handleProdiChange}
                jurusan={userJurusan}
                includeAllProdi
              />
            </div>

            {/* 4-Step Horizontal Stepper */}
            <section className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
              <ol className="flex flex-wrap md:flex-nowrap items-center gap-3 sm:gap-2 w-full">
                {WORKFLOW_STEPS.map((step, index) => {
                  const isCompleted = step.id < currentStep;
                  const isActive = step.id === currentStep;

                  return (
                    <React.Fragment key={step.id}>
                      <li className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0 transition-colors ${
                            isActive
                              ? 'bg-[#FFB020] text-[#0A2352] shadow-2xs'
                              : isCompleted
                                ? 'bg-[#0A2352] text-white'
                                : 'bg-[#EEF2F7] text-[#51607A]'
                          }`}
                        >
                          {isCompleted ? <Check size={14} strokeWidth={2.5} /> : step.id}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-[12.5px] font-bold leading-tight ${
                              isActive || isCompleted ? 'text-[#0F1B33]' : 'text-[#51607A]'
                            }`}
                          >
                            {step.title}
                          </p>
                          <p className="text-[11px] text-[#51607A] leading-tight mt-0.5">
                            {step.desc}
                          </p>
                        </div>
                      </li>

                      {index < WORKFLOW_STEPS.length - 1 && (
                        <div
                          className="hidden md:block flex-1 h-[1px] bg-[#E2E8F0] min-w-[16px]"
                          aria-hidden="true"
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </ol>
            </section>

            {/* 4 Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
                <p className="text-[12.5px] font-medium text-[#51607A]">
                  Mata kuliah
                </p>
                <p className="text-[24px] font-semibold text-[#0A2352] mt-1 leading-tight">
                  {summaryStats.totalCourses}
                </p>
              </div>

              <div className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
                <p className="text-[12.5px] font-medium text-[#51607A]">
                  Kelas A–D terisi
                </p>
                <p className="text-[24px] font-semibold text-[#0A2352] mt-1 leading-tight">
                  {summaryStats.filledABCD} / {summaryStats.totalABCD}
                </p>
              </div>

              <div className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
                <p className="text-[12.5px] font-medium text-[#51607A]">
                  Dosen terlibat
                </p>
                <p className="text-[24px] font-semibold text-[#0A2352] mt-1 leading-tight">
                  {summaryStats.lecturersCount}
                </p>
              </div>

              <div className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
                <p className="text-[12.5px] font-medium text-[#51607A]">
                  Kelas E belum diisi
                </p>
                <p
                  className={`text-[24px] font-semibold mt-1 leading-tight ${
                    summaryStats.unfilledE === 0
                      ? 'text-[#0E5A2B]'
                      : 'text-[#854D0E]'
                  }`}
                >
                  {summaryStats.unfilledE} / {summaryStats.totalCourses}
                </p>
              </div>
            </div>

            {/* Rekomendasi Sistem Tersedia Box */}
            <section className="bg-[#F5F8FF] border border-[#D8E2F3] rounded-[14px] px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_2px_10px_rgba(10,35,82,0.02)]">
              <div className="flex items-start sm:items-center gap-3">
                <Lightbulb
                  size={17}
                  strokeWidth={2}
                  className="text-[#1B4FD8] shrink-0 mt-0.5 sm:mt-0"
                  aria-hidden="true"
                />
                <div>
                  <h4 className="text-[13.5px] font-bold text-[#0A2352] leading-snug">
                    Rekomendasi sistem tersedia
                  </h4>
                  <p className="text-[12.5px] text-[#51607A] mt-0.5 leading-relaxed">
                    Saran dosen per slot dari analisis gap, rekap kompetensi, dan bidang keahlian. Anda tetap bisa mengganti dosen per slot.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleApplyRecommendation}
                  disabled={!isPeriodActive || currentCourses.length === 0}
                  className="h-[38px] px-4 bg-[#0A2352] hover:bg-[#071A3D] text-white font-bold text-[13px] rounded-[9px] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Terapkan rekomendasi
                </button>
                <button
                  type="button"
                  onClick={handleSaveDraf}
                  className="h-[38px] px-4 bg-white border border-[#D8E0EE] hover:border-[#0A2352]/40 hover:bg-slate-50 text-[#0A2352] font-bold text-[13px] rounded-[9px] transition-colors cursor-pointer"
                >
                  Simpan Draf
                </button>
                <button
                  type="button"
                  onClick={handleAjukanKajur}
                  className="h-[38px] px-4 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13px] rounded-[9px] shadow-xs transition-colors cursor-pointer"
                >
                  Ajukan ke Kajur
                </button>
              </div>
            </section>

            {/* Main Card: Koordinator dan Pengampu */}
            <section className="bg-white rounded-[16px] border border-[#D8E0EE] p-5 sm:p-6 shadow-[0_2px_12px_rgba(10,35,82,0.03)]">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <h3 className="text-[17px] sm:text-[18.5px] font-bold text-[#0A2352] leading-tight">
                    Koordinator dan Pengampu · Semester {selectedSemester} {selectedTahun}
                  </h3>
                  <p className="text-[13px] text-[#51607A] mt-1 leading-relaxed">
                    Satu dosen untuk tiap slot Teori (T) dan Praktikum (P) di setiap kelas.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start">
                  <button
                    type="button"
                    onClick={() => setIsImportOpen(true)}
                    disabled={!isPeriodActive || currentCourses.length === 0}
                    className="h-[38px] px-4 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13px] rounded-[9px] shadow-xs inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Upload size={15} strokeWidth={2.4} />
                    <span>Import Excel</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportExcel}
                    disabled={!isPeriodActive || filteredCourses.length === 0}
                    className="h-[38px] px-4 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13px] rounded-[9px] shadow-xs inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Download size={15} strokeWidth={2.4} />
                    <span>Ekspor Excel</span>
                  </button>
                </div>
              </div>

              {/* Tab Navigasi */}
              <div
                role="tablist"
                aria-label="Tampilan distribusi beban pengajar"
                className="mt-4 flex flex-wrap items-center gap-2.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'classes'}
                  onClick={() => setActiveTab('classes')}
                  className={`h-[38px] px-5 rounded-full text-[13px] transition-colors cursor-pointer ${
                    activeTab === 'classes'
                      ? 'bg-[#0A2352] text-white font-bold'
                      : 'bg-white border border-[#C7D4EC] text-[#0A2352] hover:bg-[#F8FAFC] font-semibold'
                  }`}
                >
                  Penugasan per kelas
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'recap'}
                  onClick={() => setActiveTab('recap')}
                  className={`h-[38px] px-5 rounded-full text-[13px] transition-colors cursor-pointer ${
                    activeTab === 'recap'
                      ? 'bg-[#0A2352] text-white font-bold'
                      : 'bg-white border border-[#C7D4EC] text-[#0A2352] hover:bg-[#F8FAFC] font-semibold'
                  }`}
                >
                  Rekap beban per dosen
                </button>
              </div>

              {/* Search + Filter Semester */}
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari mata kuliah atau kode"
                  className="w-full sm:w-[250px] h-[38px] px-3.5 bg-white border border-[#CBD5E1] rounded-[9px] text-[13px] text-[#0F1B33] placeholder-[#94A3B8] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8]"
                />

                <button
                  type="button"
                  onClick={() => setSemesterFilter('Semua')}
                  className={`h-[36px] px-4 rounded-full text-[12.5px] transition-colors cursor-pointer ${
                    semesterFilter === 'Semua'
                      ? 'bg-[#0A2352] text-white font-bold'
                      : 'bg-white border border-[#C7D4EC] text-[#0A2352] hover:bg-[#F8FAFC] font-semibold'
                  }`}
                >
                  Semua
                </button>

                {availableSemesters.map((sem) => {
                  const isSelected = String(semesterFilter) === String(sem);
                  return (
                    <button
                      key={sem}
                      type="button"
                      onClick={() => setSemesterFilter(String(sem))}
                      className={`h-[36px] px-4 rounded-full text-[12.5px] transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#0A2352] text-white font-bold'
                          : 'bg-white border border-[#C7D4EC] text-[#0A2352] hover:bg-[#F8FAFC] font-semibold'
                      }`}
                    >
                      Semester {sem}
                    </button>
                  );
                })}
              </div>

              {/* Legend (khusus tab Penugasan per kelas) */}
              {activeTab === 'classes' && (
                <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] font-medium text-[#51607A]">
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

              {activeTab === 'classes' ? (
              /* Grouped Table with Horizontal Scrolling Only on Container */
              <div className="mt-4 border border-[#D8E0EE] rounded-[12px] overflow-hidden bg-white shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1520px] text-left border-collapse text-[13px]">
                    <thead>
                      {/* Tier 1 Header */}
                      <tr className="bg-[#0A2352] text-white font-bold text-[11.5px] tracking-wide">
                        <th
                          scope="col"
                          rowSpan={2}
                          className="py-3 px-3 text-center border-r border-[#1E3F7D] w-14 align-middle"
                        >
                          No
                        </th>
                        <th
                          scope="col"
                          rowSpan={2}
                          className="py-3 px-3.5 text-center border-r border-[#1E3F7D] w-20 align-middle"
                        >
                          Semester
                        </th>
                        <th
                          scope="col"
                          rowSpan={2}
                          className="py-3 px-3.5 text-center border-r border-[#1E3F7D] w-28 align-middle"
                        >
                          Kode Mata Kuliah
                        </th>
                        <th
                          scope="col"
                          rowSpan={2}
                          className="py-3 px-4 text-left border-r border-[#1E3F7D] min-w-[230px] align-middle"
                        >
                          Nama Mata Kuliah
                        </th>
                        <th
                          scope="col"
                          rowSpan={2}
                          className="py-3 px-3 text-center border-r border-[#1E3F7D] w-24 align-middle"
                        >
                          Total SKS
                        </th>
                        <th
                          scope="col"
                          colSpan={3}
                          className="py-2 px-3 text-center border-r border-b border-[#1E3F7D]"
                        >
                          Sesi
                        </th>
                        <th
                          scope="col"
                          rowSpan={2}
                          className="py-3 px-3 text-center border-r border-[#1E3F7D] w-24 align-middle"
                        >
                          Total Jam
                        </th>
                        <th
                          scope="col"
                          rowSpan={2}
                          className="py-3 px-3 text-center border-r border-[#1E3F7D] w-28 align-middle"
                        >
                          Dosen Koordinator
                        </th>
                        <th
                          scope="col"
                          colSpan={CLASS_KEYS.length}
                          className="py-2 px-3 text-center border-b border-[#1E3F7D]"
                        >
                          Dosen Pengampu
                        </th>
                      </tr>

                      {/* Tier 2 Sub-Header */}
                      <tr className="bg-[#13326B] text-white/95 font-semibold text-[11px] border-b border-[#0A2352]">
                        <th
                          scope="col"
                          className="py-2 px-3 text-center border-r border-[#21468A] w-20"
                        >
                          Teori
                        </th>
                        <th
                          scope="col"
                          className="py-2 px-3 text-center border-r border-[#21468A] w-24"
                        >
                          Teori Online
                        </th>
                        <th
                          scope="col"
                          className="py-2 px-3 text-center border-r border-[#1E3F7D] w-28"
                        >
                          Praktik PBL/Lab
                        </th>

                        {CLASS_KEYS.map((cls, idx) => (
                          <th
                            key={cls}
                            scope="col"
                            className={`py-2 px-3 text-center min-w-[146px] ${
                              idx < CLASS_KEYS.length - 1
                                ? 'border-r border-[#21468A]'
                                : ''
                            }`}
                          >
                            {getClassDisplayLabel(cls)}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#E2E8F0] bg-white">
                      {filteredCourses.length > 0 ? (
                        filteredCourses.map((course, index) => {
                          const { hasTeori, hasPraktik } =
                            getCourseSlotConfig(course);
                          const totalJam = getCourseTotalJam(course);

                          const sksParts = [];
                          if (hasTeori) sksParts.push(`${course.sksTeori}T`);
                          if (hasPraktik) sksParts.push(`${course.sksPraktikum}P`);

                          return (
                            <tr
                              key={course.id}
                              className="hover:bg-[#F8FAFC] transition-colors align-top"
                            >
                              {/* 0. No */}
                              <td className="py-3.5 px-3 text-center font-semibold text-[#51607A] border-r border-[#E2E8F0]">
                                {index + 1}
                              </td>

                              {/* 1. Semester */}
                              <td className="py-3.5 px-3 text-center border-r border-[#E2E8F0]">
                                <span className="inline-block px-2.5 py-0.5 rounded-[6px] bg-[#EEF4FF] text-[#1B4FD8] font-bold text-[11.5px] whitespace-nowrap">
                                  {course.semester}
                                </span>
                              </td>

                              {/* 2. Kode Mata Kuliah */}
                              <td className="py-3.5 px-3 text-center font-bold text-[#0A2352] whitespace-nowrap border-r border-[#E2E8F0]">
                                {course.code}
                              </td>

                              {/* 3. Nama Mata Kuliah */}
                              <td className="py-3.5 px-4 border-r border-[#E2E8F0]">
                                <div className="font-bold text-[#0F1B33] leading-snug">
                                  {course.name}
                                </div>
                                <div className="text-[11.5px] text-[#51607A] mt-0.5 flex flex-wrap items-center gap-1.5">
                                  <span>{sksParts.join(' + ')} SKS</span>
                                  {selectedProdi === 'Semua Prodi' && (
                                    <>
                                      <span className="text-slate-300">•</span>
                                      <span className="font-medium text-[#1B4FD8]">
                                        {course.prodi}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </td>

                              {/* 4. Total SKS */}
                              <td className="py-3.5 px-3 text-center font-extrabold text-[#0A2352] border-r border-[#E2E8F0]">
                                {course.sks}
                              </td>

                              {/* 5. Sesi -> Teori */}
                              <td className="py-3.5 px-3 text-center font-medium text-[#0F1B33] border-r border-[#E2E8F0]">
                                {course.teoriKelas}
                              </td>

                              {/* 6. Sesi -> Teori Online */}
                              <td className="py-3.5 px-3 text-center font-medium text-[#0F1B33] border-r border-[#E2E8F0]">
                                {course.teoriOnline}
                              </td>

                              {/* 7. Sesi -> Praktik PBL/Lab */}
                              <td className="py-3.5 px-3 text-center font-medium text-[#0F1B33] border-r border-[#E2E8F0]">
                                {course.praktikJam}
                              </td>

                              {/* 8. Total Jam */}
                              <td className="py-3.5 px-3 text-center font-bold text-[#0A2352] border-r border-[#E2E8F0] whitespace-nowrap">
                                {totalJam} jam
                              </td>

                              {/* 9. Dosen Koordinator */}
                              <td className="py-3.5 px-3 text-center border-r border-[#E2E8F0]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingTarget({
                                      mode: 'koordinator',
                                      courseId: course.id
                                    })
                                  }
                                  title={
                                    course.koord
                                      ? `${course.koord} — ${
                                          LECTURER_NAME_MAP[course.koord] ||
                                          course.koord
                                        } (Klik untuk ubah Koordinator)`
                                      : 'Tetapkan Dosen Koordinator'
                                  }
                                  className={`px-2.5 py-1 rounded-[6px] text-[11.5px] font-bold border inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                    course.koord
                                      ? 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E] hover:bg-[#FDE68A]'
                                      : 'bg-[#F3F6FB] border-dashed border-[#CBD5E1] text-[#51607A] hover:border-[#1B4FD8] hover:text-[#1B4FD8]'
                                  }`}
                                >
                                  <span>
                                    {course.koord || 'Belum ditetapkan'}
                                  </span>
                                  <Pencil size={10} className="opacity-65" />
                                </button>
                              </td>

                              {/* 10-15. Dosen Pengampu: Kelas A - Kelas Batamindo */}
                              {CLASS_KEYS.map((cls, idx) => {
                                const clsData = course.classes?.[cls] || {
                                  teori: null,
                                  praktik: null
                                };

                                return (
                                  <td
                                    key={cls}
                                    className={`py-3 px-3 ${
                                      idx < CLASS_KEYS.length - 1
                                        ? 'border-r border-[#E2E8F0]'
                                        : ''
                                    }`}
                                  >
                                    <div className="space-y-1.5">
                                      {hasTeori && (
                                        <SlotRow
                                          slotType="teori"
                                          lecturerCode={clsData.teori}
                                          koordCode={course.koord}
                                          classKey={cls}
                                          courseName={course.name}
                                          onSelectSlot={() =>
                                            setEditingTarget({
                                              mode: 'slot',
                                              courseId: course.id,
                                              classKey: cls,
                                              slotType: 'teori'
                                            })
                                          }
                                        />
                                      )}

                                      {hasPraktik && (
                                        <SlotRow
                                          slotType="praktik"
                                          lecturerCode={clsData.praktik}
                                          koordCode={course.koord}
                                          classKey={cls}
                                          courseName={course.name}
                                          onSelectSlot={() =>
                                            setEditingTarget({
                                              mode: 'slot',
                                              courseId: course.id,
                                              classKey: cls,
                                              slotType: 'praktik'
                                            })
                                          }
                                        />
                                      )}
                                    </div>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td
                            colSpan={10 + CLASS_KEYS.length}
                            className="py-12 px-4 text-center text-[#51607A] text-[13.5px]"
                          >
                            {!isPeriodActive
                              ? `Belum ada data distribusi beban pengajar untuk Tahun Ajaran ${selectedTahun} Semester ${selectedSemester}.`
                              : 'Tidak ada mata kuliah yang sesuai dengan pencarian atau filter yang dipilih.'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              ) : (
                <div className="mt-4">
                  <p className="text-[12.5px] text-[#51607A] mb-3">
                    Perhitungan beban SKS berdasarkan komponen slot Teori dan Praktikum yang diampu masing-masing dosen pada Semester {selectedSemester} {selectedTahun}. Koordinator tanpa slot kelas tidak dihitung sebagai pengampu.
                  </p>
                  <div className="border border-[#D8E0EE] rounded-[12px] overflow-hidden bg-white">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[780px] text-left border-collapse text-[13px]">
                        <thead>
                          <tr className="bg-[#0A2352] text-white font-bold text-[11px] uppercase tracking-wider">
                            <th scope="col" className="py-3 px-4 w-14 text-center">
                              No
                            </th>
                            <th scope="col" className="py-3 px-4 w-20">
                              Kode
                            </th>
                            <th scope="col" className="py-3 px-4 min-w-[230px]">
                              Nama Dosen
                            </th>
                            <th scope="col" className="py-3 px-3 text-center w-24">
                              Mata Kuliah
                            </th>
                            <th scope="col" className="py-3 px-3 text-center w-32">
                              Slot Teori
                            </th>
                            <th scope="col" className="py-3 px-3 text-center w-32">
                              Slot Praktikum
                            </th>
                            <th scope="col" className="py-3 px-3 text-center w-28">
                              Total SKS
                            </th>
                            <th scope="col" className="py-3 px-4 min-w-[200px]">
                              Proporsi Beban
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0] bg-white">
                          {lecturerLoadRecap.length > 0 ? (
                            lecturerLoadRecap.map((item, index) => {
                              const pct = Math.min(
                                100,
                                Math.round((item.totalSks / maxLoadSks) * 100)
                              );
                              return (
                                <tr
                                  key={item.code}
                                  className="hover:bg-[#F8FAFC] transition-colors"
                                >
                                  <td className="py-3 px-4 text-center font-semibold text-[#51607A]">
                                    {index + 1}
                                  </td>
                                  <td className="py-3 px-4 font-bold text-[#0A2352]">
                                    {item.code}
                                  </td>
                                  <td className="py-3 px-4 font-semibold text-[#0F1B33]">
                                    {item.name}
                                  </td>
                                  <td className="py-3 px-3 text-center text-[#51607A] font-medium">
                                    {item.courseCount} MK
                                  </td>
                                  <td className="py-3 px-3 text-center text-[#51607A] font-medium">
                                    {item.teoriSlots} slot ({item.sksTeori} SKS)
                                  </td>
                                  <td className="py-3 px-3 text-center text-[#51607A] font-medium">
                                    {item.praktikSlots} slot ({item.sksPraktikum} SKS)
                                  </td>
                                  <td className="py-3 px-3 text-center font-bold text-[#0A2352]">
                                    {item.totalSks} SKS
                                  </td>
                                  <td className="py-3 px-4">
                                    <div className="flex items-center gap-3">
                                      <div className="flex-1 h-2 bg-[#EEF2F7] rounded-full overflow-hidden">
                                        <div
                                          className="h-full bg-[#FFB020] rounded-full transition-all duration-300"
                                          style={{ width: `${pct}%` }}
                                        />
                                      </div>
                                      <span className="text-[11.5px] font-semibold text-[#51607A] w-10 text-right">
                                        {pct}%
                                      </span>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          ) : (
                            <tr>
                              <td
                                colSpan={8}
                                className="py-12 px-4 text-center text-[#51607A] text-[13.5px]"
                              >
                                {!isPeriodActive
                                  ? `Belum ada data rekap beban dosen untuk Tahun Ajaran ${selectedTahun} Semester ${selectedSemester}.`
                                  : 'Tidak ada data dosen pengampu yang sesuai dengan filter yang dipilih.'}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      {/* Modal: Atur 1 Dosen per Slot / Koordinator */}
      {editingTarget && activeEditingCourse && (
        <AssignDosenKelasDialog
          key={`${editingTarget.mode}-${activeEditingCourse.id}-${
            editingTarget.classKey || 'koord'
          }-${editingTarget.slotType || 'koord'}`}
          isOpen={Boolean(editingTarget)}
          mode={editingTarget.mode}
          course={activeEditingCourse}
          classKey={editingTarget.classKey}
          slotType={editingTarget.slotType}
          lecturers={LECTURER_DIRECTORY}
          onClose={() => setEditingTarget(null)}
          onSave={handleSaveAssignment}
        />
      )}

      <DistribusiImportDialog
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        courses={courses}
        templateCourses={filteredCourses.length > 0 ? filteredCourses : currentCourses}
        onConfirmImport={handleConfirmImport}
      />
    </div>
  );
};

export default DistribusiBebanPage;
