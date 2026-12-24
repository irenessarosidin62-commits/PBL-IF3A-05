import React, { useState, useMemo } from 'react';
import KajurNavbar from '../../components/kajur/KajurNavbar';
import KajurSidebar from '../../components/kajur/KajurSidebar';
import KajurFilterBar from '../../components/kajur/KajurFilterBar';
import RekomendasiTable from '../../components/kajur/RekomendasiTable';
import RekomendasiPengembanganCard from '../../components/kajur/RekomendasiPengembanganCard';
import Toast from '../../components/common/Toast';
import PageHeader from '../../components/common/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { extractJurusanFromUnit, getProdiByJurusan } from '../../constants/competencyConstants';
import { getUserPageSubtitle } from '../../utils/userDisplay';
import { TI_COURSES_BY_PRODI, TI_PRODIS } from '../../constants/tiCoursesCatalog';

const SAMPLE_PRODI_LECTURERS = {
  'D3 Teknik Informatika': [
    { koordinator: 'Dwi Amalia', pengajar: 'Dwi Amalia', approved: false },
    { koordinator: 'Swono Sibagariang', pengajar: 'Swono Sibagariang', approved: false },
    { koordinator: 'Nadya Setya', pengajar: 'Nizan', approved: false },
    { koordinator: 'Nur Zahrati', pengajar: 'Dwi Amalia', approved: false },
    { koordinator: 'Yeni Rokhayati', pengajar: 'Yeni Rokhayati', approved: false },
    { koordinator: 'Swono Sibagariang', pengajar: 'Hamim Tohari', approved: false }
  ]
};

// Dataset Usulan Penugasan Dosen resmi Jurusan Teknik Informatika sesuai urutan PDF
const INITIAL_RECOMMENDATIONS_BY_PRODI = Object.fromEntries(
  TI_PRODIS.map((prodi, pIdx) => {
    const courses = TI_COURSES_BY_PRODI[prodi] || [];
    const presets = SAMPLE_PRODI_LECTURERS[prodi] || [
      { koordinator: 'Dwi Amalia', pengajar: 'Dwi Amalia', approved: false },
      { koordinator: 'Swono Sibagariang', pengajar: 'Swono Sibagariang', approved: false }
    ];
    return [
      prodi,
      courses.map((c, idx) => {
        const preset = presets[idx % presets.length];
        return {
          id: pIdx * 100 + idx + 1,
          code: c.code,
          name: c.name,
          semester: c.semester,
          sks: c.sks,
          koordinator: preset.koordinator,
          pengajar: preset.pengajar,
          approved: Boolean(preset.approved),
          description: c.description
        };
      })
    ];
  })
);

const RekomendasiPenugasanPage = () => {
  const { user } = useAuth();
  const userJurusan =
    user?.jurusan || extractJurusanFromUnit(user?.unit || user?.prodi) || 'Teknik Informatika';
  const prodiList = getProdiByJurusan(userJurusan);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('rekomendasi');

  // Top Filter States (Tahun Ajaran, Semester, Program Studi)
  const [selectedTahun, setSelectedTahun] = useState('2026/2027');
  const [selectedSemester, setSelectedSemester] = useState('Ganjil');
  const [selectedProdi, setSelectedProdi] = useState(() => prodiList[0] || TI_PRODIS[0]);

  // Recommendations state mapped by Prodi
  const [dataByProdi, setDataByProdi] = useState(INITIAL_RECOMMENDATIONS_BY_PRODI);

  // Toast feedback state
  const [toast, setToast] = useState({ show: false, message: '', isError: false });

  const showToast = (message, isError = false) => {
    setToast({ show: true, message, isError });
  };

  // Current prodi recommendations (kosong untuk jurusan yang mata kuliahnya belum diisi)
  const currentCourses = useMemo(() => {
    if (userJurusan !== 'Teknik Informatika') {
      return [];
    }
    if (selectedSemester === 'Genap' || selectedTahun !== '2026/2027') {
      return [];
    }

    const prodiCourses = dataByProdi[selectedProdi] || [];
    // Ganjil: hanya mata kuliah semester ganjil (1, 3, 5, 7)
    return prodiCourses.filter((item) => Number(item.semester) % 2 !== 0);
  }, [userJurusan, dataByProdi, selectedProdi, selectedSemester, selectedTahun]);

  // Update course assignment (Koordinator & Pengajar)
  const handleUpdateCourse = (updatedCourse) => {
    setDataByProdi((prev) => {
      const prodiList = prev[selectedProdi] || [];
      return {
        ...prev,
        [selectedProdi]: prodiList.map((item) =>
          item.id === updatedCourse.id ? { ...item, ...updatedCourse } : item
        )
      };
    });
  };

  // Toggle approval checkbox
  const handleToggleApprove = (courseId) => {
    setDataByProdi((prev) => {
      const prodiList = prev[selectedProdi] || [];
      return {
        ...prev,
        [selectedProdi]: prodiList.map((item) =>
          item.id === courseId ? { ...item, approved: !item.approved } : item
        )
      };
    });
  };

  return (
    <div className="min-h-screen bg-[#F3F6FB] flex flex-col font-sans">
      {/* Toast Alert Notification */}
      {toast.show && (
        <Toast
          message={toast.message}
          type={toast.isError ? 'error' : 'success'}
          onClose={() => setToast({ show: false, message: '', isError: false })}
        />
      )}

      {/* Top Navbar */}
      <KajurNavbar
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
      />

      {/* Main Container: Sidebar + Page Content */}
      <div className="flex-1 flex w-full relative">
        {/* Sidebar Component */}
        <KajurSidebar
          isOpen={isSidebarOpen}
          activeMenu={activeMenu}
          onSelectMenu={(menuId) => setActiveMenu(menuId)}
        />

        {/* Main Content Area: Smooth proportional expansion when sidebar collapses */}
        <main className="flex-1 min-w-0 transition-all duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] pl-4 pr-6 sm:pl-6 sm:pr-10 lg:pl-8 lg:pr-12 py-6 sm:py-8 w-full">
          <div className="w-full animate-page-enter">
            {/* Header: Title + 3 Dropdown Filters */}
            <PageHeader
              title="Rekomendasi Penugasan Dosen"
              subtitle={getUserPageSubtitle(user, 'Kepala Jurusan')}
              actions={
                <KajurFilterBar
                  selectedTahun={selectedTahun}
                  onTahunChange={setSelectedTahun}
                  selectedSemester={selectedSemester}
                  onSemesterChange={setSelectedSemester}
                  selectedProdi={selectedProdi}
                  onProdiChange={setSelectedProdi}
                  jurusan={userJurusan}
                />
              }
            />

            {/* Main Content Card: Usulan per Mata Kuliah */}
            <RekomendasiTable
              courses={currentCourses}
              selectedTahun={selectedTahun}
              selectedSemester={selectedSemester}
              selectedProdi={selectedProdi}
              onUpdateCourse={handleUpdateCourse}
              onToggleApprove={handleToggleApprove}
              onNotify={showToast}
            />

            {/* Rekomendasi Pengembangan dari Hasil Tinjauan Analisis Gap */}
            <RekomendasiPengembanganCard jurusan={userJurusan} onNotify={showToast} />
          </div>
        </main>
      </div>
    </div>
  );
};

export default RekomendasiPenugasanPage;
