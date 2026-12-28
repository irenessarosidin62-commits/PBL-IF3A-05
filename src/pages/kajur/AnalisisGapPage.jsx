import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  extractJurusanFromUnit,
  getProdiByJurusan
} from '../../constants/competencyConstants';
import KajurNavbar from '../../components/kajur/KajurNavbar';
import KajurSidebar from '../../components/kajur/KajurSidebar';
import KajurFilterBar from '../../components/kajur/KajurFilterBar';
import GapSummaryCards from '../../components/kajur/GapSummaryCards';
import GapCourseTable from '../../components/kajur/GapCourseTable';
import Toast from '../../components/common/Toast';
import PageHeader from '../../components/common/PageHeader';
import { getUserPageSubtitle } from '../../utils/userDisplay';

const AnalisisGapPage = () => {
  const { user } = useAuth();
  const userJurusan =
    user?.jurusan || extractJurusanFromUnit(user?.unit || user?.prodi) || 'Teknik Informatika';
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('gap');
  const [selectedTahun, setSelectedTahun] = useState('2026/2027');
  const [selectedSemester, setSelectedSemester] = useState('Ganjil');
  const [selectedProdi, setSelectedProdi] = useState(
    () =>
      getProdiByJurusan(
        user?.jurusan || extractJurusanFromUnit(user?.unit || user?.prodi)
      )[0] || 'D3 Teknik Informatika'
  );
  const [toast, setToast] = useState({ show: false, message: '', isError: false });

  const showToast = (message, isError = false) => {
    setToast({ show: true, message, isError });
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
            {/* Page Heading */}
            <PageHeader
              title="Analisis Gap Sumber Daya"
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
                  includeAllProdi
                />
              }
            />

            <div className="space-y-6">
              {/* 1. Sumber Data Analisis & Ringkasan Kebutuhan Sumber Daya */}
              <GapSummaryCards jurusan={userJurusan} />

              {/* 2. Rincian per Mata Kuliah Table */}
              <GapCourseTable
                jurusan={userJurusan}
                selectedTahun={selectedTahun}
                selectedSemester={selectedSemester}
                selectedProdi={selectedProdi}
                onExportSuccess={showToast}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AnalisisGapPage;
