import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Plus,
  Pencil,
  Lightbulb,
  Building2,
  Loader2,
  Search,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import SekjurNavbar from '../../components/sekjur/SekjurNavbar';
import SekjurSidebar from '../../components/sekjur/SekjurSidebar';
import SekjurFilterBar from '../../components/sekjur/SekjurFilterBar';
import AssignDosenKelasDialog from '../../components/sekjur/AssignDosenKelasDialog';
import DistribusiImportDialog from '../../components/sekjur/DistribusiImportDialog';
import Toast from '../../components/common/Toast';
import PageHeader from '../../components/common/PageHeader';
import { ImporExcelButton, EksporExcelButton } from '../../components/common/ExcelButton';
import { getUserPageSubtitle } from '../../utils/userDisplay';
import {
  CLASS_KEYS,
  ROOM_CLASS_KEYS,
  REGULAR_CLASS_KEYS,
  getClassDisplayLabel,
  getCourseTotalTeoriJam,
  getCourseTotalJam,
  getCourseSlotConfig,
  validateSlotAssignment,
  isClassroomCategory,
  isLabOrWorkspaceCategory,
  isClassFilled,
  hasAnyAssignedInClass,
  calculateLecturerLoadRecap,
  exportDistribusiBebanToExcel
} from '../../components/sekjur/distribusiBebanUtils';
import {
  fetchSekjurDistribusiBeban,
  saveSekjurDistribusiKoordinator,
  saveSekjurDistribusiSlot,
  saveSekjurDistribusiDraft,
  submitSekjurDistribusiToKajur,
  applySekjurDistribusiRecommendation,
  importSekjurDistribusiExcel
} from '../../services/sekjurService';
import { isSameProdi } from '../../components/sekjur/pemetaanDosenWaliUtils';
import {
  extractJurusanFromUnit,
  getProdiByJurusan
} from '../../constants/competencyConstants';

const KAJUR_REVIEW_TEXT_MAP = {
  menunggu_sekjur: {
    label: 'Menunggu Sekjur',
    textClass: 'text-[#64748B]'
  },
  menunggu_kajur: {
    label: 'Menunggu Kajur',
    textClass: 'text-[#1D4ED8]'
  },
  ditolak_kajur: {
    label: 'Ditolak Kajur',
    textClass: 'text-[#B91C1C]'
  },
  disetujui_catatan: {
    label: 'Disetujui dengan Catatan',
    textClass: 'text-[#15803D]'
  },
  rekomendasi_pengembangan: {
    label: 'Masuk Rekomendasi Pengembangan',
    textClass: 'text-[#B45309]'
  }
};

const getCourseAssignedLecturerCodes = (course, hasTeori, hasPraktik) => {
  const set = new Set();
  CLASS_KEYS.forEach((cls) => {
    const slot = course.classes?.[cls];
    if (!slot) return;
    if (hasTeori && slot.teori) set.add(slot.teori);
    if (hasPraktik && slot.praktik) set.add(slot.praktik);
  });
  return Array.from(set).sort();
};

const SlotRow = ({
  slotType,
  lecturerCode,
  lecturerNameMap = {},
  koordCode,
  classKey,
  courseName,
  onSelectSlot
}) => {
  const isTeori = slotType === 'teori';
  const slotLabel = isTeori ? 'Teori' : 'Praktikum';
  const isKoord = Boolean(lecturerCode && koordCode && lecturerCode === koordCode);
  const classLabel = getClassDisplayLabel(classKey);
  const fullName = lecturerNameMap[lecturerCode] || lecturerCode;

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
          title={`${lecturerCode} — ${fullName} (Klik untuk ganti dosen ${slotLabel} ${classLabel})`}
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

  // Database-backed state
  const [courses, setCourses] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [savingRoomKey, setSavingRoomKey] = useState('');
  const [fetchError, setFetchError] = useState('');

  // Table Filters & Tabs
  const [activeTab, setActiveTab] = useState('classes'); // 'classes' | 'rooms' | 'recap'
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

  const applyServerPayload = useCallback((data) => {
    setCourses(data.courses || []);
    setLecturers(data.lecturers || []);
    setRooms(data.rooms || []);
    setFetchError('');
  }, []);

  const loadDistribusiData = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchSekjurDistribusiBeban({
        academicYear: selectedTahun,
        semester: selectedSemester
      });
      applyServerPayload(data);
    } catch (err) {
      const msg = err?.message || 'Gagal memuat data distribusi beban pengajar.';
      setCourses([]);
      setFetchError(msg);
      showToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [selectedTahun, selectedSemester, applyServerPayload]);

  useEffect(() => {
    loadDistribusiData();
  }, [loadDistribusiData]);

  const lecturerNameMap = useMemo(
    () => Object.fromEntries(lecturers.map((l) => [l.code, l.name])),
    [lecturers]
  );

  // Live room pools derived from Laboran's sarana_prasarana table
  const classroomRooms = useMemo(
    () => rooms.filter((r) => isClassroomCategory(r.category)),
    [rooms]
  );

  const labOrWorkspaceRooms = useMemo(
    () => rooms.filter((r) => isLabOrWorkspaceCategory(r.category)),
    [rooms]
  );

  const roomById = useMemo(
    () => new Map(rooms.map((r) => [Number(r.id), r])),
    [rooms]
  );

  const currentCourses = useMemo(() => {
    if (selectedProdi === 'Semua Prodi') return courses;
    return courses.filter((c) => isSameProdi(c.prodi, selectedProdi));
  }, [courses, selectedProdi]);

  const isPeriodActive = currentCourses.length > 0;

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
      return calculateLecturerLoadRecap(semesterFilteredCourses, lecturers);
    }

    const matchingCourses = semesterFilteredCourses.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );

    if (matchingCourses.length > 0) {
      return calculateLecturerLoadRecap(matchingCourses, lecturers);
    }

    return calculateLecturerLoadRecap(semesterFilteredCourses, lecturers).filter(
      (item) =>
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q)
    );
  }, [semesterFilteredCourses, searchQuery, lecturers]);

  // Room Tab Summary Metrics (Ruang dari Laboran, Slot ruang terisi, Ruang bermasalah atau rusak)
  const roomSummaryStats = useMemo(() => {
    let totalSlots = 0;
    let filledSlots = 0;

    currentCourses.forEach((course) => {
      const { hasTeori, hasPraktik } = getCourseSlotConfig(course);
      ROOM_CLASS_KEYS.forEach((cls) => {
        const clsData = course.classes?.[cls] || {};
        if (hasTeori) {
          totalSlots += 1;
          const room = clsData.teoriRoomId
            ? roomById.get(Number(clsData.teoriRoomId))
            : null;
          if (room && room.status !== 'rusak') filledSlots += 1;
        }
        if (hasPraktik) {
          totalSlots += 1;
          const room = clsData.praktikRoomId
            ? roomById.get(Number(clsData.praktikRoomId))
            : null;
          if (room && room.status !== 'rusak') filledSlots += 1;
        }
      });
    });

    const issueOrBrokenRooms = rooms.filter(
      (r) => r.status === 'bermasalah' || r.status === 'rusak'
    ).length;

    return {
      totalRooms: rooms.length,
      filledRoomSlots: filledSlots,
      totalRoomSlots: totalSlots,
      fillPercent:
        totalSlots > 0 ? Math.min(100, Math.round((filledSlots / totalSlots) * 100)) : 0,
      issueOrBrokenRooms
    };
  }, [currentCourses, rooms, roomById]);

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

  const handleSaveDraf = async () => {
    setIsMutating(true);
    try {
      const data = await saveSekjurDistribusiDraft({
        academicYear: selectedTahun,
        semester: selectedSemester
      });
      applyServerPayload(data);
      showToast(
        data.message || 'Draf distribusi beban pengajar berhasil disimpan ke database!'
      );
    } catch (err) {
      showToast(err?.message || 'Gagal menyimpan draf distribusi beban.', 'error');
    } finally {
      setIsMutating(false);
    }
  };

  const handleAjukanKajur = async () => {
    if (currentCourses.length === 0) {
      showToast(
        'Tidak ada data mata kuliah untuk diajukan pada periode ini.',
        'error'
      );
      return;
    }

    setIsMutating(true);
    try {
      const data = await submitSekjurDistribusiToKajur({
        academicYear: selectedTahun,
        semester: selectedSemester
      });
      applyServerPayload(data);
      showToast(
        data.message || 'Usulan distribusi beban pengajar berhasil diajukan ke Kajur!'
      );
    } catch (err) {
      showToast(
        err?.message || 'Gagal mengajukan usulan distribusi beban ke Kajur.',
        'error'
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleApplyRecommendation = async () => {
    if (currentCourses.length === 0) {
      showToast('Tidak ada data mata kuliah pada periode ini.', 'error');
      return;
    }

    setIsMutating(true);
    try {
      const data = await applySekjurDistribusiRecommendation({
        academicYear: selectedTahun,
        semester: selectedSemester,
        prodi: selectedProdi
      });
      applyServerPayload(data);
      showToast(data.message || 'Rekomendasi sistem berhasil diterapkan!');
    } catch (err) {
      showToast(err?.message || 'Gagal menerapkan rekomendasi sistem.', 'error');
    } finally {
      setIsMutating(false);
    }
  };

  const handleSaveAssignment = async (payload) => {
    const targetCourse = courses.find((c) => c.id === payload.courseId);
    if (!targetCourse) return;

    if (payload.mode === 'koordinator') {
      try {
        const data = await saveSekjurDistribusiKoordinator({
          courseId: payload.courseId,
          academicYear: selectedTahun,
          semester: selectedSemester,
          koord: payload.koord || null
        });
        applyServerPayload(data);
        showToast(
          payload.koord
            ? `Koordinator ${targetCourse.code} ditetapkan ke ${payload.koord}.`
            : `Koordinator ${targetCourse.code} diatur ke belum ditetapkan.`
        );
      } catch (err) {
        showToast(err?.message || 'Gagal menyimpan dosen koordinator.', 'error');
      }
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

    try {
      const data = await saveSekjurDistribusiSlot({
        courseId,
        academicYear: selectedTahun,
        semester: selectedSemester,
        classKey,
        slotType,
        lecturerCode: validation.lecturerCode,
        koord
      });
      applyServerPayload(data);

      const slotText = slotType === 'teori' ? 'Teori' : 'Praktikum';
      const classLabel = getClassDisplayLabel(classKey);
      showToast(
        validation.lecturerCode
          ? `Dosen ${slotText} ${classLabel} (${targetCourse.code}) berhasil disimpan!`
          : `Slot ${slotText} ${classLabel} (${targetCourse.code}) dikosongkan.`
      );
    } catch (err) {
      showToast(err?.message || 'Gagal menyimpan penugasan dosen.', 'error');
    }
  };

  const handleSelectRoomSlot = async ({
    course,
    classKey,
    slotType,
    roomIdValue
  }) => {
    const nextRoomId = roomIdValue ? Number(roomIdValue) : null;
    if (nextRoomId) {
      const chosenRoom = roomById.get(nextRoomId);
      if (!chosenRoom) {
        showToast('Ruangan tidak ditemukan pada data Sarpras Laboran.', 'error');
        return;
      }
      if (chosenRoom.status === 'rusak') {
        showToast(
          `Ruang "${chosenRoom.code}" berstatus Rusak dan tidak bisa dipilih.`,
          'error'
        );
        return;
      }
      if (slotType === 'teori' && !isClassroomCategory(chosenRoom.category)) {
        showToast('Slot Teori hanya dapat memilih Ruang Kelas.', 'error');
        return;
      }
      if (slotType === 'praktik' && !isLabOrWorkspaceCategory(chosenRoom.category)) {
        showToast(
          'Slot Praktikum hanya dapat memilih Lab Komputer atau Workspace.',
          'error'
        );
        return;
      }
    }

    const key = `${course.id}-${classKey}-${slotType}`;
    setSavingRoomKey(key);
    try {
      const data = await saveSekjurDistribusiSlot({
        courseId: course.id,
        academicYear: selectedTahun,
        semester: selectedSemester,
        classKey,
        slotType,
        roomId: nextRoomId
      });
      applyServerPayload(data);
      const slotText = slotType === 'teori' ? 'Teori' : 'Praktikum';
      const chosenRoom = nextRoomId ? roomById.get(nextRoomId) : null;
      showToast(
        chosenRoom
          ? `Ruang ${slotText} ${getClassDisplayLabel(classKey)} (${course.code}) diatur ke ${chosenRoom.code}.`
          : `Ruang ${slotText} ${getClassDisplayLabel(classKey)} (${course.code}) dikosongkan.`
      );
    } catch (err) {
      showToast(err?.message || 'Gagal menyimpan pilihan ruangan.', 'error');
    } finally {
      setSavingRoomKey('');
    }
  };

  const handleExportExcel = () => {
    const activeCourses =
      activeTab === 'rooms' ? currentCourses : filteredCourses;

    if (activeTab === 'recap' && lecturerLoadRecap.length === 0) {
      showToast('Tidak ada data rekap beban dosen untuk diekspor.', 'error');
      return;
    }

    if (activeTab !== 'recap' && activeCourses.length === 0) {
      showToast('Tidak ada data distribusi beban untuk diekspor.', 'error');
      return;
    }

    try {
      exportDistribusiBebanToExcel(activeCourses, lecturerLoadRecap, {
        selectedProdi,
        selectedTahun,
        activeTab,
        rooms
      });
      const label =
        activeTab === 'rooms'
          ? 'ruang per mata kuliah'
          : activeTab === 'recap'
            ? 'rekap beban per dosen'
            : 'distribusi beban pengajar';
      showToast(`Data ${label} berhasil diekspor ke Excel!`);
    } catch {
      showToast('Gagal mengekspor data ke Excel.', 'error');
    }
  };

  const handleConfirmImport = async (
    validItems,
    { allowOverwrite = false } = {}
  ) => {
    if (!isPeriodActive) {
      showToast('Tidak ada mata kuliah aktif untuk diimpor.', 'error');
      return;
    }

    setIsMutating(true);
    try {
      const data = await importSekjurDistribusiExcel({
        academicYear: selectedTahun,
        semester: selectedSemester,
        validItems,
        allowOverwrite
      });
      applyServerPayload(data);
      setIsImportOpen(false);

      const appliedSlots = data.appliedSlots || 0;
      const skippedConflicts = data.skippedConflicts || 0;

      if (appliedSlots === 0 && skippedConflicts > 0) {
        showToast(
          `Tidak ada slot yang diubah (${skippedConflicts} penugasan konflik dilewati karena tidak ditimpa).`,
          'error'
        );
        return;
      }

      if (skippedConflicts > 0) {
        showToast(
          `Impor berhasil: ${appliedSlots} slot penugasan disimpan ke database, ${skippedConflicts} konflik dilewati.`
        );
        return;
      }

      showToast(
        `Impor berhasil: ${appliedSlots} slot penugasan distribusi beban disimpan ke database.`
      );
    } catch (err) {
      showToast(
        err?.message || 'Gagal mengimpor data distribusi beban ke database.',
        'error'
      );
    } finally {
      setIsMutating(false);
    }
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

        <main className="flex-1 min-w-0 transition-all duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] pl-4 pr-6 sm:pl-6 sm:pr-10 lg:pl-8 lg:pr-12 py-6 sm:py-8 w-full">
          <div className="w-full max-w-[1240px] mx-auto space-y-5 animate-page-enter">
            {/* Page Header & Top Filter Dropdowns */}
            <PageHeader
              title="Distribusi Beban Pengajar"
              subtitle={getUserPageSubtitle(user, 'Sekretaris Jurusan')}
              className="mb-0"
              actions={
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
              }
            />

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
                  disabled={isLoading || isMutating || !isPeriodActive}
                  className="h-[38px] px-4 bg-[#0A2352] hover:bg-[#071A3D] text-white font-bold text-[13px] rounded-[9px] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Terapkan rekomendasi
                </button>
                <button
                  type="button"
                  onClick={handleSaveDraf}
                  disabled={isLoading || isMutating}
                  className="h-[38px] px-4 bg-white border border-[#D8E0EE] hover:border-[#0A2352]/40 hover:bg-slate-50 text-[#0A2352] font-bold text-[13px] rounded-[9px] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Simpan Draf
                </button>
                <button
                  type="button"
                  onClick={handleAjukanKajur}
                  disabled={isLoading || isMutating || !isPeriodActive}
                  className="h-[38px] px-4 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13px] rounded-[9px] shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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
                  <ImporExcelButton
                    size="sm"
                    onClick={() => setIsImportOpen(true)}
                    disabled={isLoading || isMutating || !isPeriodActive}
                  />

                  <EksporExcelButton
                    size="sm"
                    onClick={handleExportExcel}
                    disabled={
                      isLoading ||
                      (activeTab === 'recap'
                        ? lecturerLoadRecap.length === 0
                        : activeTab === 'rooms'
                          ? currentCourses.length === 0
                          : filteredCourses.length === 0)
                    }
                  />
                </div>
              </div>

              {/* Tab Navigasi (3 Tabs) */}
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
                  aria-selected={activeTab === 'rooms'}
                  onClick={() => setActiveTab('rooms')}
                  className={`h-[38px] px-5 rounded-full text-[13px] transition-colors cursor-pointer ${
                    activeTab === 'rooms'
                      ? 'bg-[#0A2352] text-white font-bold'
                      : 'bg-white border border-[#C7D4EC] text-[#0A2352] hover:bg-[#F8FAFC] font-semibold'
                  }`}
                >
                  Ruang per mata kuliah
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

              {/* Search + Filter Semester Dropdown (Penugasan & Rekap) */}
              {activeTab !== 'rooms' && (
                <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search
                      size={16}
                      className="text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        activeTab === 'recap'
                          ? 'Cari nama dosen, kode dosen, atau mata kuliah'
                          : 'Cari mata kuliah atau kode'
                      }
                      className="w-full h-[40px] pl-10 pr-4 bg-white border border-[#CBD5E1] rounded-[9px] text-[13px] text-[#0F1B33] placeholder-[#94A3B8] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] transition-colors"
                    />
                  </div>

                  <div className="relative shrink-0 w-full sm:w-[195px]">
                    <select
                      aria-label="Filter semester"
                      value={semesterFilter}
                      onChange={(e) => setSemesterFilter(e.target.value)}
                      className="w-full h-[40px] pl-3.5 pr-9 bg-white border border-[#CBD5E1] rounded-[9px] text-[13px] font-semibold text-[#0F1B33] appearance-none cursor-pointer focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] transition-colors"
                    >
                      <option value="Semua">Semua Semester</option>
                      {availableSemesters.map((sem) => (
                        <option key={sem} value={String(sem)}>
                          Semester {sem}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={16}
                      className="text-[#51607A] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              )}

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

              {isLoading ? (
                <div className="mt-6 py-14 flex flex-col items-center justify-center gap-2.5 text-[#51607A] border border-[#E2E8F0] rounded-[12px] bg-[#F8FAFD]">
                  <Loader2 size={24} className="animate-spin text-[#1B4FD8]" />
                  <p className="text-[13.5px] font-medium">
                    Memuat data mata kuliah, dosen, dan ruangan dari database...
                  </p>
                </div>
              ) : fetchError ? (
                <div className="mt-6 py-10 px-5 text-center border border-[#FECACA] rounded-[12px] bg-[#FEF2F2] text-[#B42318]">
                  <p className="text-[13.5px] font-semibold">{fetchError}</p>
                  <button
                    type="button"
                    onClick={loadDistribusiData}
                    className="mt-3 h-[36px] px-4 bg-white border border-[#FECACA] hover:bg-[#FEE4E2] text-[#B42318] font-bold text-[12.5px] rounded-[8px] transition-colors cursor-pointer"
                  >
                    Muat Ulang Data
                  </button>
                </div>
              ) : activeTab === 'classes' ? (
              /* Grouped Table with Horizontal Scrolling Only on Container */
              <div className="mt-4 border border-[#D8E0EE] rounded-[12px] overflow-hidden bg-white shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1750px] text-left border-collapse text-[13px]">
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
                          colSpan={2}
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
                          className="py-2 px-3 text-center border-r border-b border-[#1E3F7D]"
                        >
                          Dosen Pengampu
                        </th>
                        <th
                          scope="col"
                          rowSpan={2}
                          className="py-3 px-4 text-center min-w-[220px] align-middle"
                        >
                          Tinjauan Kajur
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
                                : 'border-r border-[#1E3F7D]'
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
                                {getCourseTotalTeoriJam(course)}
                              </td>

                              {/* 6. Sesi -> Praktik PBL/Lab */}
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
                                          lecturerNameMap[course.koord] ||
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
                                          lecturerNameMap={lecturerNameMap}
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
                                          lecturerNameMap={lecturerNameMap}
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

                              {/* 16. Tinjauan Kajur */}
                              <td className="py-3.5 px-4 border-l border-[#E2E8F0] align-middle">
                                {(() => {
                                  const assignedCodes = getCourseAssignedLecturerCodes(
                                    course,
                                    hasTeori,
                                    hasPraktik
                                  );
                                  const decision = course.kajurDecision;

                                  if (!decision) {
                                    const meta =
                                      assignedCodes.length === 0
                                        ? KAJUR_REVIEW_TEXT_MAP.menunggu_sekjur
                                        : KAJUR_REVIEW_TEXT_MAP.menunggu_kajur;
                                    return (
                                      <div className="text-center">
                                        <span
                                          className={`text-[12.5px] font-semibold leading-snug ${meta.textClass}`}
                                        >
                                          {meta.label}
                                        </span>
                                      </div>
                                    );
                                  }

                                  const meta =
                                    KAJUR_REVIEW_TEXT_MAP[decision.status] ||
                                    KAJUR_REVIEW_TEXT_MAP.menunggu_kajur;

                                  let noteText = '';
                                  if (decision.status === 'ditolak_kajur') {
                                    noteText = decision.alasanPenolakan || '';
                                  } else if (decision.status === 'disetujui_catatan') {
                                    noteText = decision.catatan || '';
                                  } else if (
                                    decision.status === 'rekomendasi_pengembangan'
                                  ) {
                                    const prefix = decision.jenisRekomendasi
                                      ? `${decision.jenisRekomendasi}: `
                                      : '';
                                    noteText = `${prefix}${
                                      decision.keteranganRekomendasi || ''
                                    }`.trim();
                                  }

                                  const savedAssigned = Array.isArray(
                                    decision.assignedLecturers
                                  )
                                    ? [...decision.assignedLecturers]
                                        .map((c) => String(c).trim())
                                        .filter(Boolean)
                                        .sort()
                                    : [];
                                  const sekjurUpdatedAfterRejection =
                                    decision.status === 'ditolak_kajur' &&
                                    savedAssigned.length > 0 &&
                                    (savedAssigned.length !== assignedCodes.length ||
                                      savedAssigned.some(
                                        (val, i) => val !== assignedCodes[i]
                                      ));

                                  return (
                                    <div className="space-y-1 text-left">
                                      <p
                                        className={`text-[12.5px] font-bold leading-snug ${meta.textClass}`}
                                      >
                                        {meta.label}
                                      </p>
                                      {noteText && (
                                        <p
                                          title={noteText}
                                          className="text-[12px] text-[#334155] leading-snug line-clamp-3"
                                        >
                                          {noteText}
                                        </p>
                                      )}
                                      {sekjurUpdatedAfterRejection && (
                                        <p className="text-[11px] font-medium text-[#1D4ED8] leading-snug">
                                          Usulan diperbarui · menunggu tinjau ulang
                                        </p>
                                      )}
                                    </div>
                                  );
                                })()}
                              </td>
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
              ) : activeTab === 'rooms' ? (
                <div className="mt-4 space-y-4">
                  {/* Info Banner terintegrasi Laboran */}
                  <div className="bg-[#F5F8FF] border border-[#D8E2F3] rounded-[12px] px-4 py-3 flex items-start sm:items-center gap-3">
                    <Building2
                      size={18}
                      strokeWidth={2}
                      className="text-[#1B4FD8] shrink-0 mt-0.5 sm:mt-0"
                      aria-hidden="true"
                    />
                    <p className="text-[12.5px] sm:text-[13px] text-[#1E3A8A] leading-relaxed">
                      Data ruang diinput oleh <strong className="font-bold">Laboran</strong>. Sekjur memilih ruang untuk tiap kelas (A sampai E) pada setiap mata kuliah, tetapi tidak mengubah data ruangnya. Ruang berstatus Rusak tidak bisa dipilih.
                    </p>
                  </div>

                  {/* 3 Room Summary Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
                      <p className="text-[12.5px] font-medium text-[#51607A]">
                        Ruang dari Laboran
                      </p>
                      <p className="text-[24px] font-semibold text-[#0A2352] mt-1 leading-tight">
                        {roomSummaryStats.totalRooms} ruang
                      </p>
                    </div>

                    <div className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[12.5px] font-medium text-[#51607A]">
                          Slot ruang terisi
                        </p>
                        <p className="text-[18px] font-semibold text-[#9A6700] leading-tight">
                          {roomSummaryStats.filledRoomSlots} / {roomSummaryStats.totalRoomSlots}
                        </p>
                      </div>
                      <div className="mt-3 h-2 bg-[#EEF2F7] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#FFB020] rounded-full transition-all duration-300"
                          style={{ width: `${roomSummaryStats.fillPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
                      <p className="text-[12.5px] font-medium text-[#51607A]">
                        Ruang bermasalah atau rusak
                      </p>
                      <p className="text-[24px] font-semibold text-[#B42318] mt-1 leading-tight">
                        {roomSummaryStats.issueOrBrokenRooms}
                      </p>
                    </div>
                  </div>

                  {/* Legend Rule for Room Selection */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-[#51607A]">
                    <span>
                      <strong className="font-bold text-[#0F1B33]">T</strong> = ruang Teori ·{' '}
                      <strong className="font-bold text-[#0F1B33]">P</strong> = ruang Praktikum
                    </span>
                    <span>
                      Teori hanya memilih Ruang Kelas. Praktikum memilih Lab Komputer atau Workspace.
                    </span>
                  </div>

                  {/* Room Table */}
                  <div className="border border-[#D8E0EE] rounded-[12px] overflow-hidden bg-white shadow-2xs">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[1440px] text-left border-collapse text-[13px]">
                        <thead>
                          <tr className="bg-[#0A2352] text-white font-bold text-[11px] uppercase tracking-wider">
                            <th scope="col" className="py-3.5 px-4 min-w-[230px]">
                              Nama Mata Kuliah
                            </th>
                            <th scope="col" className="py-3.5 px-3 text-center w-24">
                              Total SKS
                            </th>
                            <th scope="col" className="py-3.5 px-3 text-center w-20">
                              Teori
                            </th>
                            <th scope="col" className="py-3.5 px-3 text-center w-20">
                              Praktik
                            </th>
                            <th scope="col" className="py-3.5 px-3 text-center w-24">
                              Total Jam
                            </th>
                            <th scope="col" className="py-3.5 px-3 text-center w-28">
                              Koordinator
                            </th>
                            <th scope="col" className="py-3.5 px-3 text-center w-24">
                              Sesi
                            </th>
                            {ROOM_CLASS_KEYS.map((cls) => (
                              <th
                                key={cls}
                                scope="col"
                                className="py-3.5 px-3 text-center min-w-[205px]"
                              >
                                {getClassDisplayLabel(cls)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0] bg-white">
                          {currentCourses.length > 0 ? (
                            currentCourses.map((course) => {
                              const { hasTeori, hasPraktik } =
                                getCourseSlotConfig(course);
                              const teoriJam = getCourseTotalTeoriJam(course);
                              const totalJam = getCourseTotalJam(course);

                              const sksParts = [];
                              if (hasTeori) sksParts.push(`${course.sksTeori}T`);
                              if (hasPraktik) sksParts.push(`${course.sksPraktikum}P`);

                              return (
                                <tr
                                  key={course.id}
                                  className="hover:bg-[#F8FAFC] transition-colors align-top"
                                >
                                  <td className="py-3.5 px-4">
                                    <div className="font-bold text-[#0F1B33] leading-snug">
                                      {course.name}
                                    </div>
                                    <div className="text-[11.5px] text-[#51607A] mt-0.5 flex flex-wrap items-center gap-1.5">
                                      <span>
                                        {sksParts.length > 0
                                          ? `${sksParts.join(' + ')} SKS`
                                          : `${course.sks} SKS`}
                                      </span>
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
                                  <td className="py-3.5 px-3 text-center font-extrabold text-[#0A2352]">
                                    {course.sks}
                                  </td>
                                  <td className="py-3.5 px-3 text-center font-medium text-[#0F1B33]">
                                    {teoriJam}
                                  </td>
                                  <td className="py-3.5 px-3 text-center font-medium text-[#0F1B33]">
                                    {course.praktikJam}
                                  </td>
                                  <td className="py-3.5 px-3 text-center font-bold text-[#0A2352] whitespace-nowrap">
                                    {totalJam} jam
                                  </td>
                                  <td className="py-3.5 px-3 text-center">
                                    {course.koord ? (
                                      <span
                                        title={`${course.koord} — ${
                                          lecturerNameMap[course.koord] || course.koord
                                        }`}
                                        className="inline-block px-2.5 py-0.5 rounded-[6px] bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] font-bold text-[11.5px]"
                                      >
                                        {course.koord}
                                      </span>
                                    ) : (
                                      <span className="text-[12px] text-[#94A3B8]">
                                        -
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3.5 px-3 text-center text-[#51607A] font-medium whitespace-nowrap">
                                    {ROOM_CLASS_KEYS.length} kelas
                                  </td>

                                  {ROOM_CLASS_KEYS.map((cls) => {
                                    const clsData = course.classes?.[cls] || {};
                                    const teoriKey = `${course.id}-${cls}-teori`;
                                    const praktikKey = `${course.id}-${cls}-praktik`;

                                    return (
                                      <td key={cls} className="py-3 px-2.5">
                                        {!hasTeori && !hasPraktik ? (
                                          <span className="text-[11.5px] text-[#94A3B8]">
                                            Tidak perlu ruang
                                          </span>
                                        ) : (
                                          <div className="space-y-1.5">
                                            {hasTeori && (
                                              <div className="flex items-center gap-1.5">
                                                <span className="w-5 h-5 rounded-[5px] bg-[#EFF4FF] text-[#1B4FD8] text-[10.5px] font-bold inline-flex items-center justify-center shrink-0">
                                                  T
                                                </span>
                                                <select
                                                  aria-label={`Ruang Teori ${course.name} Kelas ${cls}`}
                                                  value={
                                                    clsData.teoriRoomId
                                                      ? String(clsData.teoriRoomId)
                                                      : ''
                                                  }
                                                  disabled={savingRoomKey === teoriKey}
                                                  onChange={(e) =>
                                                    handleSelectRoomSlot({
                                                      course,
                                                      classKey: cls,
                                                      slotType: 'teori',
                                                      roomIdValue: e.target.value
                                                    })
                                                  }
                                                  className="w-full min-w-[162px] h-[34px] px-2.5 bg-white border border-[#CBD5E1] rounded-[8px] text-[12.5px] font-medium text-[#0F1B33] focus:outline-none focus:border-[#1B4FD8] focus:ring-[2px] focus:ring-[#D6DFF8] cursor-pointer disabled:bg-slate-100"
                                                >
                                                  <option value="">
                                                    Pilih ruang kelas
                                                  </option>
                                                  {classroomRooms.map((r) => (
                                                    <option
                                                      key={r.id}
                                                      value={String(r.id)}
                                                      disabled={r.isBroken}
                                                    >
                                                      {r.code} · {r.capacity} orang
                                                      {r.isBroken
                                                        ? ' (Rusak)'
                                                        : r.isIssue
                                                          ? ' (Bermasalah)'
                                                          : ''}
                                                    </option>
                                                  ))}
                                                </select>
                                              </div>
                                            )}

                                            {hasPraktik && (
                                              <div className="flex items-center gap-1.5">
                                                <span className="w-5 h-5 rounded-[5px] bg-[#FEF9C3] text-[#92400E] text-[10.5px] font-bold inline-flex items-center justify-center shrink-0">
                                                  P
                                                </span>
                                                <select
                                                  aria-label={`Ruang Praktikum ${course.name} Kelas ${cls}`}
                                                  value={
                                                    clsData.praktikRoomId
                                                      ? String(clsData.praktikRoomId)
                                                      : ''
                                                  }
                                                  disabled={savingRoomKey === praktikKey}
                                                  onChange={(e) =>
                                                    handleSelectRoomSlot({
                                                      course,
                                                      classKey: cls,
                                                      slotType: 'praktik',
                                                      roomIdValue: e.target.value
                                                    })
                                                  }
                                                  className="w-full min-w-[162px] h-[34px] px-2.5 bg-white border border-[#CBD5E1] rounded-[8px] text-[12.5px] font-medium text-[#0F1B33] focus:outline-none focus:border-[#1B4FD8] focus:ring-[2px] focus:ring-[#D6DFF8] cursor-pointer disabled:bg-slate-100"
                                                >
                                                  <option value="">
                                                    Pilih lab / workspace
                                                  </option>
                                                  {labOrWorkspaceRooms.map((r) => (
                                                    <option
                                                      key={r.id}
                                                      value={String(r.id)}
                                                      disabled={r.isBroken}
                                                    >
                                                      {r.code} · {r.capacity} orang
                                                      {r.isBroken
                                                        ? ' (Rusak)'
                                                        : r.isIssue
                                                          ? ' (Bermasalah)'
                                                          : ''}
                                                    </option>
                                                  ))}
                                                </select>
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </td>
                                    );
                                  })}
                                </tr>
                              );
                            })
                          ) : (
                            <tr>
                              <td
                                colSpan={7 + ROOM_CLASS_KEYS.length}
                                className="py-12 px-4 text-center text-[#51607A] text-[13.5px]"
                              >
                                {`Belum ada data mata kuliah untuk Tahun Ajaran ${selectedTahun} Semester ${selectedSemester}.`}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-4">
                  <p className="text-[12.5px] text-[#51607A] mb-3">
                    Perhitungan beban mengajar dihitung otomatis berdasarkan penugasan dosen pada tab Penugasan per kelas untuk Semester {selectedSemester} {selectedTahun}. Koordinator tanpa slot kelas tidak dihitung sebagai pengampu.
                  </p>
                  <div className="border border-[#D8E0EE] rounded-[12px] overflow-hidden bg-white">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[960px] text-left border-collapse text-[13px]">
                        <thead>
                          <tr className="bg-[#0A2352] text-white font-bold text-[11px] uppercase tracking-wider">
                            <th scope="col" className="py-3 px-4 w-14 text-center">
                              No
                            </th>
                            <th scope="col" className="py-3 px-4 w-20">
                              Kode
                            </th>
                            <th scope="col" className="py-3 px-4 min-w-[200px]">
                              Nama Dosen
                            </th>
                            <th scope="col" className="py-3 px-4 min-w-[220px]">
                              Mata Kuliah Diampu
                            </th>
                            <th scope="col" className="py-3 px-3 text-center w-28">
                              Jumlah Kelas
                            </th>
                            <th scope="col" className="py-3 px-3 text-center w-36">
                              Total Jam Teori
                            </th>
                            <th scope="col" className="py-3 px-3 text-center w-36">
                              Total Jam Praktikum
                            </th>
                            <th scope="col" className="py-3 px-4 min-w-[210px]">
                              Total Beban Mengajar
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
                                  className="hover:bg-[#F8FAFC] transition-colors align-top"
                                >
                                  <td className="py-3.5 px-4 text-center font-semibold text-[#51607A]">
                                    {index + 1}
                                  </td>
                                  <td className="py-3.5 px-4 font-bold text-[#0A2352]">
                                    {item.code}
                                  </td>
                                  <td className="py-3.5 px-4 font-semibold text-[#0F1B33]">
                                    {item.name}
                                  </td>
                                  <td className="py-3.5 px-4 text-[#0F1B33]">
                                    <div className="font-semibold text-[12.5px]">
                                      {item.courseCount} Mata Kuliah
                                    </div>
                                    <div className="text-[11.5px] text-[#51607A] mt-0.5 leading-snug">
                                      {item.courseNames?.join(', ') || '-'}
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-3 text-center text-[#0F1B33] font-semibold">
                                    {item.classCount} kelas
                                  </td>
                                  <td className="py-3.5 px-3 text-center text-[#51607A] font-medium">
                                    {item.teoriHours} jam ({item.sksTeori} SKS)
                                  </td>
                                  <td className="py-3.5 px-3 text-center text-[#51607A] font-medium">
                                    {item.praktikHours} jam ({item.sksPraktikum} SKS)
                                  </td>
                                  <td className="py-3.5 px-4">
                                    <div className="flex items-center justify-between gap-2 text-[12.5px] font-bold text-[#0A2352] mb-1.5">
                                      <span>{item.totalSks} SKS</span>
                                      <span className="text-[#51607A] font-semibold">
                                        {item.totalJam} jam
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2.5">
                                      <div className="flex-1 h-2 bg-[#EEF2F7] rounded-full overflow-hidden">
                                        <div
                                          className="h-full bg-[#FFB020] rounded-full transition-all duration-300"
                                          style={{ width: `${pct}%` }}
                                        />
                                      </div>
                                      <span className="text-[11.5px] font-semibold text-[#51607A] w-9 text-right">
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
                                  : 'Belum ada penugasan dosen pengampu pada filter yang dipilih.'}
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
          lecturers={lecturers}
          onClose={() => setEditingTarget(null)}
          onSave={handleSaveAssignment}
        />
      )}

      <DistribusiImportDialog
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        courses={courses}
        templateCourses={filteredCourses.length > 0 ? filteredCourses : currentCourses}
        lecturers={lecturers}
        onConfirmImport={handleConfirmImport}
      />
    </div>
  );
};

export default DistribusiBebanPage;
