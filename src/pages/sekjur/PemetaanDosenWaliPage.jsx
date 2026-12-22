import React, { useState, useMemo } from 'react';
import { Download, Upload, Plus, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import SekjurNavbar from '../../components/sekjur/SekjurNavbar';
import SekjurSidebar from '../../components/sekjur/SekjurSidebar';
import SekjurFilterBar from '../../components/sekjur/SekjurFilterBar';
import Toast from '../../components/common/Toast';
import {
  loadStoredDosenWali,
  saveStoredDosenWali,
  getLecturerAssignedProdis,
  getLecturerStatusInfo,
  computeDosenWaliSummary,
  assignDosenWaliClass,
  removeDosenWaliClass,
  exportDosenWaliToExcel,
  isSameProdi
} from '../../components/sekjur/pemetaanDosenWaliUtils';
import { extractJurusanFromUnit } from '../../constants/competencyConstants';
import {
  TetapkanDosenWaliDialog,
  DosenWaliImportDialog
} from '../../components/sekjur/DosenWaliDialogs';

const STATUS_BADGE_CLASSES = {
  padat: 'bg-[#FEE4E2] text-[#B42318]',
  aktif: 'bg-[#DDF5E6] text-[#0E5A2B]',
  kandidat: 'bg-[#FEF3C7] text-[#92400E]',
  inactive: 'bg-[#EEF1F6] text-[#51607A]'
};

const PemetaanDosenWaliPage = () => {
  const { user } = useAuth();
  const userName = user?.name || 'Qeysha Nadine';
  const userRole =
    user?.role === 'Sekjur' || !user ? 'Sekretaris Jurusan' : user.role;
  const userJurusan = user?.jurusan || extractJurusanFromUnit(user?.unit);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('wali');

  // Header Filters (Tahun Ajaran + Prodi)
  const [selectedTahun, setSelectedTahun] = useState('2026/2027');
  const [selectedProdi, setSelectedProdi] = useState('Semua Prodi');

  // Persisted Dosen Wali state
  const [lecturers, setLecturers] = useState(() => loadStoredDosenWali());

  // Modals
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Toast state
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const isTahunActive = selectedTahun === '2026/2027';

  // Scoped lecturers & classes for active Tahun Ajaran + Prodi filter
  const visibleLecturers = useMemo(() => {
    if (!isTahunActive) return [];

    return lecturers
      .map((dosen) => {
        const scopedClasses =
          selectedProdi === 'Semua Prodi'
            ? dosen.classes || []
            : (dosen.classes || []).filter((c) => isSameProdi(c.prodi, selectedProdi));

        return {
          ...dosen,
          visibleClasses: scopedClasses,
          assignedProdis: getLecturerAssignedProdis(dosen, scopedClasses),
          statusInfo: getLecturerStatusInfo(dosen, scopedClasses)
        };
      })
      .filter((dosen) => {
        if (selectedProdi === 'Semua Prodi') return true;
        return (
          dosen.visibleClasses.length > 0 || isSameProdi(dosen.homeProdi, selectedProdi)
        );
      });
  }, [lecturers, selectedProdi, isTahunActive]);

  // Dynamic Summary KPI metrics
  const summary = useMemo(() => {
    if (!isTahunActive) {
      return {
        activeDosenCount: 0,
        activeClassesCount: 0,
        kandidatCount: 0,
        finished2026Count: 0
      };
    }
    return computeDosenWaliSummary(lecturers, selectedProdi);
  }, [lecturers, selectedProdi, isTahunActive]);

  // Handlers
  const handleAssignSubmit = ({ prodi, angkatan, kelas, lecturerId }) => {
    const result = assignDosenWaliClass(lecturers, {
      prodi,
      angkatan,
      kelas,
      lecturerId
    });

    if (!result.success) {
      return result;
    }

    setLecturers(result.updated);
    saveStoredDosenWali(result.updated);

    if (result.transferredFrom) {
      showToast(
        `${result.classLabel} ditetapkan ke ${result.targetName} (dipindahkan dari ${result.transferredFrom}).`
      );
    } else {
      showToast(
        `${result.classLabel} berhasil ditetapkan ke ${result.targetName}!`
      );
    }

    return result;
  };

  const handleConfirmImport = (validAssignments = []) => {
    let nextLecturers = lecturers;
    let appliedCount = 0;

    validAssignments.forEach((item) => {
      const res = assignDosenWaliClass(nextLecturers, {
        prodi: item.prodi,
        angkatan: item.angkatan,
        kelas: item.kelas,
        lecturerId: item.lecturerId
      });
      if (res.success) {
        nextLecturers = res.updated;
        appliedCount += 1;
      }
    });

    if (appliedCount > 0) {
      setLecturers(nextLecturers);
      saveStoredDosenWali(nextLecturers);
      showToast(`${appliedCount} pemetaan dosen wali berhasil diimpor!`);
    }
  };

  const handleRemoveClass = (lecturerId, classId, classLabel) => {
    const updated = removeDosenWaliClass(lecturers, lecturerId, classId);
    setLecturers(updated);
    saveStoredDosenWali(updated);
    showToast(`Penugasan kelas ${classLabel} dilepas.`);
  };

  const handleExportExcel = () => {
    if (!isTahunActive || visibleLecturers.length === 0) {
      showToast('Tidak ada data pemetaan dosen wali untuk diekspor.', 'error');
      return;
    }

    try {
      exportDosenWaliToExcel(visibleLecturers, {
        selectedTahun,
        selectedProdi
      });
      showToast('Data pemetaan dosen wali berhasil diekspor ke Excel!');
    } catch {
      showToast('Gagal mengekspor data pemetaan ke Excel.', 'error');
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

      {/* Main Container */}
      <div className="flex-1 flex w-full relative">
        <SekjurSidebar
          isOpen={isSidebarOpen}
          activeMenu={activeMenu}
          onSelectMenu={(menuId) => setActiveMenu(menuId)}
        />

        <main className="flex-1 min-w-0 transition-all duration-300 ease-in-out pl-4 pr-6 sm:pl-6 sm:pr-10 lg:pl-8 lg:pr-12 py-6 sm:py-8 w-full">
          <div className="w-full max-w-[1240px] mx-auto space-y-6">
            {/* Header Row */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-[27px] font-bold text-[#0A2352] tracking-tight leading-tight">
                  Pemetaan Dosen Wali
                </h2>
                <p className="text-[13px] sm:text-[14px] text-[#51607A] font-medium mt-1">
                  {userName} • {userRole} Teknik Informatika • Kelas dan kompetensi di halaman ini adalah data contoh
                </p>
              </div>

              <SekjurFilterBar
                selectedTahun={selectedTahun}
                onTahunChange={setSelectedTahun}
                selectedProdi={selectedProdi}
                onProdiChange={setSelectedProdi}
                jurusan={userJurusan}
                includeAllProdi
                hideSemester
              />
            </div>

            {/* 4 Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
                <p className="text-[12.5px] font-medium text-[#51607A]">
                  Dosen wali aktif
                </p>
                <p className="text-[24px] font-semibold text-[#0A2352] mt-1 leading-tight">
                  {summary.activeDosenCount}
                </p>
              </div>

              <div className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
                <p className="text-[12.5px] font-medium text-[#51607A]">
                  Kelas wali aktif
                </p>
                <p className="text-[24px] font-semibold text-[#0A2352] mt-1 leading-tight">
                  {summary.activeClassesCount}
                </p>
              </div>

              <div className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
                <p className="text-[12.5px] font-medium text-[#51607A]">
                  Kandidat (0 kelas)
                </p>
                <p className="text-[24px] font-semibold text-[#9A6700] mt-1 leading-tight">
                  {summary.kandidatCount}
                </p>
              </div>

              <div className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
                <p className="text-[12.5px] font-medium text-[#51607A]">
                  Kelas selesai 2026
                </p>
                <p className="text-[24px] font-semibold text-[#0A2352] mt-1 leading-tight">
                  {summary.finished2026Count}
                </p>
              </div>
            </div>

            {/* Main Full-Width Card: Dosen dan kelas walinya */}
            <section className="bg-white rounded-[16px] border border-[#D8E0EE] p-5 sm:p-6 shadow-[0_2px_12px_rgba(10,35,82,0.03)]">
              {/* Card Header & Action Buttons */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-[17px] sm:text-[18px] font-bold text-[#0A2352] leading-tight">
                    Dosen dan kelas walinya
                  </h3>
                  <p className="text-[13px] text-[#51607A] mt-1">
                    Kelas yang mahasiswanya sudah lulus tidak dihitung sebagai beban wali.
                  </p>
                </div>

                {/* Aligned Horizontal Action Row: Import + Export + + Tetapkan Dosen Wali */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsImportModalOpen(true)}
                    disabled={!isTahunActive}
                    className="h-[42px] px-4 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13.5px] rounded-[10px] shadow-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Upload size={16} strokeWidth={2.3} />
                    <span>Import Excel</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportExcel}
                    disabled={!isTahunActive || visibleLecturers.length === 0}
                    className="h-[42px] px-4 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13.5px] rounded-[10px] shadow-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Download size={16} strokeWidth={2.3} />
                    <span>Export Excel</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsAssignModalOpen(true)}
                    disabled={!isTahunActive}
                    className="h-[42px] px-4.5 bg-[#1B4FD8] hover:bg-[#153EB5] text-white font-bold text-[13.5px] rounded-[10px] shadow-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1B4FD8] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus size={17} strokeWidth={2.5} />
                    <span>Tetapkan Dosen Wali</span>
                  </button>
                </div>
              </div>

              {/* Full-Width Responsive Table */}
              <div className="border border-[#E2E8F0] rounded-[12px] overflow-hidden bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#51607A] font-bold text-[11px] uppercase tracking-wider">
                        <th scope="col" className="py-3.5 px-4 min-w-[230px]">
                          DOSEN
                        </th>
                        <th scope="col" className="py-3.5 px-4 min-w-[200px]">
                          PRODI
                        </th>
                        <th scope="col" className="py-3.5 px-4 w-32 whitespace-nowrap">
                          KOMPETENSI
                        </th>
                        <th scope="col" className="py-3.5 px-4 min-w-[270px]">
                          KELAS WALI
                        </th>
                        <th scope="col" className="py-3.5 px-4 w-40">
                          STATUS
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#E2E8F0]">
                      {visibleLecturers.length > 0 ? (
                        visibleLecturers.map((dosen) => {
                          const badgeStyle =
                            STATUS_BADGE_CLASSES[dosen.statusInfo.variant] ||
                            STATUS_BADGE_CLASSES.inactive;

                          return (
                            <tr
                              key={dosen.id}
                              className="hover:bg-[#F8FAFC]/80 transition-colors align-top"
                            >
                              {/* DOSEN */}
                              <td className="py-3.5 px-4">
                                <div className="font-bold text-[#0F1B33] leading-snug">
                                  {dosen.name}
                                </div>
                                <div className="text-[11.5px] text-[#51607A] mt-0.5">
                                  NIP: {dosen.nip}
                                </div>
                              </td>

                              {/* PRODI */}
                              <td className="py-3.5 px-4">
                                {dosen.assignedProdis.length > 0 ? (
                                  <div className="flex flex-wrap gap-1.5">
                                    {dosen.assignedProdis.map((prodiName) => (
                                      <span
                                        key={prodiName}
                                        className="inline-flex items-center px-2.5 py-1 rounded-[7px] bg-[#F3F6FB] border border-[#E2E8F0] text-[#0A2352] font-semibold text-[11.5px] leading-snug"
                                      >
                                        {prodiName}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-[12px] text-[#94A3B8] italic">
                                    Belum ditentukan
                                  </span>
                                )}
                              </td>

                              {/* KOMPETENSI */}
                              <td className="py-3.5 px-4 font-semibold text-[#0F1B33] whitespace-nowrap">
                                {dosen.kompetensiCount} bidang
                              </td>

                              {/* KELAS WALI */}
                              <td className="py-3.5 px-4">
                                {dosen.visibleClasses.length > 0 ? (
                                  <div className="flex flex-wrap gap-1.5">
                                    {dosen.visibleClasses.map((cls) =>
                                      cls.finished2026 ? (
                                        <span
                                          key={cls.id}
                                          className="inline-flex items-center px-2.5 py-1 rounded-[7px] bg-[#F1F5F9] border border-[#CBD5E1] text-[#64748B] font-medium text-[11.5px] whitespace-nowrap"
                                        >
                                          {cls.label}
                                        </span>
                                      ) : (
                                        <span
                                          key={cls.id}
                                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] bg-[#EFF4FF] border border-[#C7D7FE] text-[#1E3A8A] font-semibold text-[11.5px] whitespace-nowrap"
                                        >
                                          <span>{cls.label}</span>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleRemoveClass(
                                                dosen.id,
                                                cls.id,
                                                cls.label
                                              )
                                            }
                                            title={`Lepas kelas ${cls.label}`}
                                            aria-label={`Lepas kelas ${cls.label} dari ${dosen.name}`}
                                            className="text-[#1E3A8A]/60 hover:text-[#B42318] transition-colors cursor-pointer"
                                          >
                                            <X size={12} strokeWidth={2.5} />
                                          </button>
                                        </span>
                                      )
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-[12px] text-[#94A3B8] italic">
                                    Belum menjadi wali kelas
                                  </span>
                                )}
                              </td>

                              {/* STATUS */}
                              <td className="py-3.5 px-4">
                                <span
                                  className={`inline-block px-3 py-1 rounded-full text-[11.5px] font-bold whitespace-nowrap ${badgeStyle}`}
                                >
                                  {dosen.statusInfo.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-12 px-4 text-center text-[#51607A] text-[13.5px]"
                          >
                            {!isTahunActive
                              ? `Belum ada data pemetaan dosen wali untuk Tahun Ajaran ${selectedTahun}.`
                              : `Tidak ada data dosen wali untuk program studi ${selectedProdi}.`}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Card: Dasar pemetaan */}
            <section className="bg-[#EFF4FF] border border-[#D6DFF8] rounded-[14px] px-5 py-4">
              <h4 className="text-[13.5px] font-bold text-[#0A2352]">
                Dasar pemetaan
              </h4>
              <p className="text-[12.5px] text-[#51607A] mt-1 leading-relaxed">
                Pemetaan mempertimbangkan bidang kompetensi dosen, pemerataan beban perwalian aktif (ideal maksimal 3 kelas), serta keberlanjutan hingga mahasiswa lulus.
              </p>
            </section>
          </div>
        </main>
      </div>

      {/* Modal: Tetapkan Dosen Wali */}
      {isAssignModalOpen && (
        <TetapkanDosenWaliDialog
          isOpen={isAssignModalOpen}
          onClose={() => setIsAssignModalOpen(false)}
          lecturers={lecturers}
          jurusan={userJurusan}
          onSubmit={handleAssignSubmit}
        />
      )}

      {/* Modal: Import Excel */}
      {isImportModalOpen && (
        <DosenWaliImportDialog
          isOpen={isImportModalOpen}
          onClose={() => setIsImportModalOpen(false)}
          lecturers={lecturers}
          onConfirmImport={handleConfirmImport}
        />
      )}
    </div>
  );
};

export default PemetaanDosenWaliPage;
