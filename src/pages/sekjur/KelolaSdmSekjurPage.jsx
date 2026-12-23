import React, { useState, useMemo, useEffect } from 'react';
import { Plus, Upload, Download, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import SekjurNavbar from '../../components/sekjur/SekjurNavbar';
import SekjurSidebar from '../../components/sekjur/SekjurSidebar';
import Toast from '../../components/common/Toast';
import {
  ProdiFormDialog,
  AddTuUserDialog
} from '../../components/sekjur/SdmDialogs';
import SdmImportDialog from '../../components/sekjur/SdmImportDialog';
import { exportSdmToExcel } from '../../components/sekjur/sdmExcelUtils';
import {
  fetchSekjurTuUsers,
  fetchSekjurTuCandidates,
  createSekjurTuUser,
  toggleSekjurTuStatus
} from '../../services/sekjurService';
import { extractJurusanFromUnit } from '../../constants/competencyConstants';

const PRESET_DOSEN_KPS = [
  'Yeni Rokhayati, S.S.T., M.Sc.',
  'Dr. Ahmad Hamim Thohari, S.T., M.T.',
  'Nadya Satya Handayani, M.Kom.',
  'Dwi Amalia Purnamasari, S.T., M.Kom.',
  'Swono Sibagariang, S.Kom., M.Kom.',
  'Sri Rahayu, S.Pd., M.Ed.'
];

const INITIAL_PRODI_LIST = [
  {
    id: 1,
    kode: 'IF',
    nama: 'Teknik Informatika',
    kps: 'Yeni Rokhayati, S.S.T., M.Sc.'
  },
  {
    id: 2,
    kode: 'AN',
    nama: 'Animasi',
    kps: 'Dr. Ahmad Hamim Thohari, S.T., M.T.'
  },
  {
    id: 3,
    kode: 'TRM',
    nama: 'Teknologi Rekayasa Multimedia',
    kps: 'Nadya Satya Handayani, M.Kom.'
  },
  {
    id: 4,
    kode: 'TKO',
    nama: 'Prodi TKO',
    kps: 'Dwi Amalia Purnamasari, S.T., M.Kom.'
  },
  {
    id: 5,
    kode: 'GM',
    nama: 'Geomatika',
    kps: 'Swono Sibagariang, S.Kom., M.Kom.'
  }
];

const KelolaSdmSekjurPage = () => {
  const { user } = useAuth();
  const userName = user?.name || 'Qeysha Nadine';
  const userRole =
    user?.role === 'Sekjur' || !user ? 'Sekretaris Jurusan' : user.role;

  const userJurusan =
    user?.jurusan ||
    extractJurusanFromUnit(user?.unit || user?.prodi) ||
    'Teknik Informatika';

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('sdm');

  const [prodiList, setProdiList] = useState(INITIAL_PRODI_LIST);

  // Inline KPS editing state
  const [editingKpsProdiId, setEditingKpsProdiId] = useState(null);
  const [draftKpsValue, setDraftKpsValue] = useState('');

  // TU Jurusan state (loaded from database pengguna role = 'Tata Usaha')
  const [tuUsers, setTuUsers] = useState([]);
  const [tuCandidates, setTuCandidates] = useState([]);
  const [tuJurusan, setTuJurusan] = useState(userJurusan);
  const [isLoadingTu, setIsLoadingTu] = useState(true);
  const [isLoadingCandidates, setIsLoadingCandidates] = useState(false);
  const [togglingTuId, setTogglingTuId] = useState(null);
  const [tuError, setTuError] = useState('');

  // Dialog states
  const [isAddProdiOpen, setIsAddProdiOpen] = useState(false);
  const [isAddTuOpen, setIsAddTuOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    let cancelled = false;
    const loadTuUsers = async () => {
      try {
        const [usersData, candidatesData] = await Promise.all([
          fetchSekjurTuUsers(),
          fetchSekjurTuCandidates().catch(() => ({ candidates: [] }))
        ]);
        if (cancelled) return;
        setTuJurusan(usersData.jurusan || userJurusan);
        setTuUsers(usersData.tuUsers || []);
        setTuCandidates(candidatesData.candidates || []);
        setTuError('');
      } catch (err) {
        if (cancelled) return;
        setTuError(
          err.message || 'Gagal memuat daftar pengguna TU dari database.'
        );
      } finally {
        if (!cancelled) {
          setIsLoadingTu(false);
        }
      }
    };

    loadTuUsers();
    return () => {
      cancelled = true;
    };
  }, [userJurusan]);

  const kpsOptions = useMemo(() => {
    const set = new Set(PRESET_DOSEN_KPS);
    prodiList.forEach((item) => {
      if (item.kps && item.kps !== 'Belum ditetapkan') {
        set.add(item.kps);
      }
    });
    return Array.from(set);
  }, [prodiList]);

  // Summary KPI counts
  const assignedKpsCount = useMemo(
    () =>
      prodiList.filter(
        (item) => item.kps && item.kps !== 'Belum ditetapkan'
      ).length,
    [prodiList]
  );

  const activeTuCount = useMemo(
    () => tuUsers.filter((item) => item.status === 'Aktif').length,
    [tuUsers]
  );

  const tuListForExport = useMemo(
    () =>
      tuUsers.map((item) => ({
        penempatan: `TU Jurusan ${item.jurusan || tuJurusan}`,
        nama: item.name,
        status: item.status
      })),
    [tuUsers, tuJurusan]
  );

  // Prodi & KPS handlers
  const handleAddProdi = (newProdi) => {
    setProdiList((prev) => [
      ...prev,
      {
        id: Date.now(),
        ...newProdi
      }
    ]);
    showToast(`Program studi "${newProdi.nama}" berhasil ditambahkan!`);
  };

  const handleStartEditKps = (item) => {
    setEditingKpsProdiId(item.id);
    setDraftKpsValue(item.kps || kpsOptions[0] || '');
  };

  const handleSaveInlineKps = (prodiId) => {
    const clean = draftKpsValue.trim();
    if (!clean) {
      showToast('Silakan pilih KPS terlebih dahulu.', 'error');
      return;
    }

    setProdiList((prev) =>
      prev.map((item) =>
        item.id === prodiId ? { ...item, kps: clean } : item
      )
    );
    setEditingKpsProdiId(null);
    setDraftKpsValue('');
    showToast('Ketua Program Studi (KPS) berhasil diperbarui!');
  };

  // TU Jurusan handlers
  const handleOpenAddTu = async () => {
    setIsAddTuOpen(true);
    setIsLoadingCandidates(true);
    try {
      const data = await fetchSekjurTuCandidates();
      setTuCandidates(data.candidates || []);
    } catch {
      // Keep previously loaded candidates if refresh fails
    } finally {
      setIsLoadingCandidates(false);
    }
  };

  const handleCreateTuUser = async (payload) => {
    const res = await createSekjurTuUser(payload);
    setTuJurusan(res.jurusan || tuJurusan);
    setTuUsers(res.tuUsers || []);
    setTuError('');
    showToast(res.message);
  };

  const handleToggleTuStatus = async (tuItem) => {
    const nextStatus = tuItem.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
    setTogglingTuId(tuItem.id);
    try {
      const res = await toggleSekjurTuStatus(tuItem.id, nextStatus);
      setTuJurusan(res.jurusan || tuJurusan);
      setTuUsers(res.tuUsers || []);
      setTuError('');
      showToast(res.message);
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui status TU.', 'error');
    } finally {
      setTogglingTuId(null);
    }
  };

  // Excel Export & Import handlers
  const handleExportExcel = () => {
    if (prodiList.length === 0 && tuListForExport.length === 0) {
      showToast('Tidak ada data SDM Jurusan untuk diekspor.', 'error');
      return;
    }

    try {
      exportSdmToExcel(prodiList, tuListForExport);
      showToast('Data SDM Jurusan berhasil diekspor ke Data_SDM_Jurusan.xlsx!');
    } catch {
      showToast('Gagal mengekspor data SDM Jurusan ke Excel.', 'error');
    }
  };

  const handleConfirmImport = ({ prodiItems = [] }) => {
    const baseId = Date.now();

    if (prodiItems.length > 0) {
      setProdiList((prev) => [
        ...prev,
        ...prodiItems.map((item, idx) => ({
          id: baseId + idx,
          ...item
        }))
      ]);
      showToast(`Berhasil mengimpor ${prodiItems.length} data Prodi & KPS!`);
    } else {
      showToast(
        'Akun TU dikelola melalui Admin dan dipilih pada bagian Tenaga Administrasi (TU) Jurusan.',
        'error'
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F6FB] flex flex-col font-sans text-[#0F1B33] overflow-x-clip">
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

      {/* Main Container: Sidebar + Content */}
      <div className="flex-1 flex w-full relative">
        <SekjurSidebar
          isOpen={isSidebarOpen}
          activeMenu={activeMenu}
          onSelectMenu={(menuId) => setActiveMenu(menuId)}
        />

        <main className="flex-1 min-w-0 transition-all duration-300 ease-in-out px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full">
          <div className="w-full max-w-[1240px] mx-auto space-y-6">
            {/* Page Heading & Top Import/Export Actions */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-2xl sm:text-[27px] font-bold text-[#0A2352] tracking-tight leading-tight">
                  Kelola SDM Jurusan
                </h2>
                <p className="text-[13px] sm:text-[14px] text-[#51607A] font-medium mt-1">
                  {userName} • {userRole} Teknik Informatika • Nama prodi dan pejabat di halaman ini adalah data contoh
                </p>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsImportOpen(true)}
                  className="h-[42px] px-4 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13.5px] rounded-[10px] shadow-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Upload size={16} strokeWidth={2.3} />
                  <span>Import Excel</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportExcel}
                  className="h-[42px] px-4 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13.5px] rounded-[10px] shadow-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download size={16} strokeWidth={2.3} />
                  <span>Export Excel</span>
                </button>
              </div>
            </div>

            {/* 4 KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
                <p className="text-[12.5px] font-medium text-[#51607A]">
                  Prodi di jurusan
                </p>
                <p className="text-[24px] font-semibold text-[#0A2352] mt-1 leading-tight">
                  {prodiList.length}
                </p>
              </div>

              <div className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
                <p className="text-[12.5px] font-medium text-[#51607A]">
                  KPS sudah ditetapkan
                </p>
                <p className="text-[24px] font-semibold text-[#0A2352] mt-1 leading-tight">
                  {assignedKpsCount} / {prodiList.length}
                </p>
              </div>

              <div className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
                <p className="text-[12.5px] font-medium text-[#51607A]">
                  TU aktif
                </p>
                <p className="text-[24px] font-semibold text-[#0A2352] mt-1 leading-tight">
                  {activeTuCount}
                </p>
              </div>

              <div className="bg-white rounded-[14px] border border-[#D8E0EE] px-5 py-4 shadow-[0_2px_10px_rgba(10,35,82,0.03)]">
                <p className="text-[12.5px] font-medium text-[#51607A]">
                  Sekjur (posisi sama)
                </p>
                <p className="text-[24px] font-semibold text-[#0A2352] mt-1 leading-tight">
                  2
                </p>
              </div>
            </div>

            {/* Card 1: Prodi dan Ketua Program Studi (KPS) */}
            <section className="bg-white rounded-[16px] border border-[#D8E0EE] p-5 sm:p-6 shadow-[0_2px_12px_rgba(10,35,82,0.03)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <h3 className="text-[17px] sm:text-[18px] font-bold text-[#0A2352] leading-tight">
                    Prodi dan Ketua Program Studi (KPS)
                  </h3>
                  <p className="text-[13px] text-[#51607A] mt-1">
                    Tambahkan prodi baru dan ganti KPS saat jabatan berpindah.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAddProdiOpen(true)}
                  className="h-[40px] px-4 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13.5px] rounded-[10px] shadow-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFB020]/50 shrink-0 self-start sm:self-auto whitespace-nowrap"
                >
                  <Plus size={16} strokeWidth={2.5} />
                  <span>Tambah Prodi</span>
                </button>
              </div>

              <div className="border border-[#E2E8F0] rounded-[12px] overflow-hidden bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left border-collapse text-[13.5px]">
                    <thead>
                      <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#51607A] font-bold text-[11.5px] uppercase tracking-wider">
                        <th scope="col" className="py-3.5 px-4 w-24">
                          KODE
                        </th>
                        <th scope="col" className="py-3.5 px-4 min-w-[200px]">
                          PROGRAM STUDI
                        </th>
                        <th scope="col" className="py-3.5 px-4 min-w-[260px]">
                          KPS
                        </th>
                        <th scope="col" className="py-3.5 px-4 w-36">
                          AKSI
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {prodiList.length > 0 ? (
                        prodiList.map((item) => {
                          const isEditing = editingKpsProdiId === item.id;
                          return (
                            <tr
                              key={item.id}
                              className="hover:bg-[#F8FAFC]/80 transition-colors"
                            >
                              <td className="py-3.5 px-4 font-bold text-[#1B4FD8]">
                                {item.kode}
                              </td>
                              <td className="py-3.5 px-4 font-bold text-[#0F1B33]">
                                {item.nama}
                              </td>
                              <td className="py-3 px-4 text-[#51607A] font-medium">
                                {isEditing ? (
                                  <div className="relative inline-block w-full max-w-[360px]">
                                    <select
                                      value={draftKpsValue}
                                      onChange={(e) => setDraftKpsValue(e.target.value)}
                                      aria-label={`Pilih KPS untuk ${item.nama}`}
                                      className="w-full h-[38px] bg-white border border-[#CBD5E1] rounded-[8px] pl-3.5 pr-9 text-[13px] font-medium text-[#0F1B33] appearance-none cursor-pointer focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8]"
                                    >
                                      {kpsOptions.map((dosen) => (
                                        <option key={dosen} value={dosen}>
                                          {dosen}
                                        </option>
                                      ))}
                                    </select>
                                    <ChevronDown
                                      size={15}
                                      className="text-[#51607A] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                                    />
                                  </div>
                                ) : (
                                  <span>{item.kps}</span>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                {isEditing ? (
                                  <button
                                    type="button"
                                    onClick={() => handleSaveInlineKps(item.id)}
                                    className="h-[34px] px-4 bg-[#0A2352] hover:bg-[#071A3D] text-white font-bold text-[12.5px] rounded-[8px] transition-colors cursor-pointer"
                                  >
                                    Simpan
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditKps(item)}
                                    className="h-[34px] px-3.5 bg-white border border-[#D8E0EE] hover:border-[#0A2352]/40 hover:bg-slate-50 text-[#0A2352] font-semibold text-[12.5px] rounded-[8px] transition-colors cursor-pointer whitespace-nowrap"
                                  >
                                    Ganti KPS
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td
                            colSpan={4}
                            className="py-10 px-4 text-center text-[#51607A] text-[13.5px]"
                          >
                            Belum ada data Program Studi dan KPS.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Card 2: Tenaga Administrasi (TU) Jurusan */}
            <section className="bg-white rounded-[16px] border border-[#D8E0EE] p-5 sm:p-6 shadow-[0_2px_12px_rgba(10,35,82,0.03)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <h3 className="text-[17px] sm:text-[18px] font-bold text-[#0A2352] leading-tight">
                    Tenaga Administrasi (TU) Jurusan
                  </h3>
                  <p className="text-[13px] text-[#51607A] mt-1">
                    Satu jurusan bisa punya beberapa TU. Atur siapa yang aktif saat ada rotasi. TU yang aktif dapat menerbitkan form kompetensi.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpenAddTu}
                  className="h-[40px] px-4 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13.5px] rounded-[10px] shadow-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFB020]/50 shrink-0 self-start sm:self-auto whitespace-nowrap"
                >
                  <Plus size={16} strokeWidth={2.5} />
                  <span>Tambah TU</span>
                </button>
              </div>

              {tuError && (
                <p className="mb-3 text-[12.5px] font-medium text-[#B42318]">
                  {tuError}
                </p>
              )}

              <div className="border border-[#E2E8F0] rounded-[12px] overflow-hidden bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left border-collapse text-[13.5px]">
                    <thead>
                      <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#51607A] font-bold text-[11.5px] uppercase tracking-wider">
                        <th scope="col" className="py-3.5 px-4 w-16">
                          NO.
                        </th>
                        <th scope="col" className="py-3.5 px-4 min-w-[180px]">
                          NAMA LENGKAP
                        </th>
                        <th scope="col" className="py-3.5 px-4 w-32">
                          NIP / NIK
                        </th>
                        <th scope="col" className="py-3.5 px-4 min-w-[220px]">
                          EMAIL
                        </th>
                        <th scope="col" className="py-3.5 px-4 w-32">
                          STATUS
                        </th>
                        <th scope="col" className="py-3.5 px-4 w-36">
                          AKSI
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {isLoadingTu ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="py-10 px-4 text-center text-[#51607A] text-[13.5px]"
                          >
                            Memuat data Tenaga Administrasi (TU)...
                          </td>
                        </tr>
                      ) : tuUsers.length > 0 ? (
                        tuUsers.map((item, index) => {
                          const isActive = item.status === 'Aktif';
                          const isBusy = togglingTuId === item.id;
                          return (
                            <tr
                              key={item.id}
                              className="hover:bg-[#F8FAFC]/80 transition-colors"
                            >
                              <td className="py-3.5 px-4 text-[#51607A] font-medium">
                                {index + 1}
                              </td>
                              <td className="py-3.5 px-4 font-bold text-[#0F1B33]">
                                {item.name}
                              </td>
                              <td className="py-3.5 px-4 text-[#51607A] font-medium">
                                {item.nik || item.nip || '-'}
                              </td>
                              <td className="py-3.5 px-4 text-[#51607A] font-medium">
                                {item.email || '-'}
                              </td>
                              <td className="py-3.5 px-4">
                                <span
                                  className={`inline-block px-3 py-1 rounded-full text-[12px] font-bold ${
                                    isActive
                                      ? 'bg-[#DDF5E6] text-[#0E5A2B]'
                                      : 'bg-[#EEF1F6] text-[#51607A]'
                                  }`}
                                >
                                  {item.status}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                {isActive ? (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleToggleTuStatus(item)}
                                    className="h-[34px] px-3.5 bg-white border border-[#F4C7C3] hover:bg-[#FEF3F2] text-[#C81E1E] font-semibold text-[12.5px] rounded-[8px] transition-colors cursor-pointer disabled:opacity-50"
                                  >
                                    {isBusy ? 'Memproses...' : 'Nonaktifkan'}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleToggleTuStatus(item)}
                                    className="h-[34px] px-4 bg-white border border-[#D8E0EE] hover:border-[#0A2352]/40 hover:bg-slate-50 text-[#0A2352] font-semibold text-[12.5px] rounded-[8px] transition-colors cursor-pointer disabled:opacity-50"
                                  >
                                    {isBusy ? 'Memproses...' : 'Aktifkan'}
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td
                            colSpan={6}
                            className="py-10 px-4 text-center text-[#51607A] text-[13.5px]"
                          >
                            Belum ada akun Tenaga Administrasi (TU) untuk Jurusan {tuJurusan}.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Info Banner (Bottom) */}
            <div className="bg-[#EFF4FF] border border-[#D6DFF8] rounded-[14px] px-5 py-4">
              <h4 className="text-[13.5px] font-bold text-[#0A2352]">
                Catatan Jabatan Sekjur
              </h4>
              <p className="text-[12.5px] text-[#51607A] mt-1 leading-relaxed">
                Sekretaris Jurusan (2 posisi) bekerja paralel untuk koordinasi penetapan KPS, pembaruan rotasi TU yang mengisi matriks kompetensi, serta pemantauan kesiapan SDM lintas program studi.
              </p>
            </div>
          </div>
        </main>
      </div>

      {/* Dialogs */}
      {isAddProdiOpen && (
        <ProdiFormDialog
          isOpen={isAddProdiOpen}
          onClose={() => setIsAddProdiOpen(false)}
          onSave={handleAddProdi}
          existingCodes={prodiList.map((p) => p.kode)}
        />
      )}

      {isAddTuOpen && (
        <AddTuUserDialog
          isOpen={isAddTuOpen}
          jurusan={tuJurusan}
          candidates={tuCandidates}
          isLoadingCandidates={isLoadingCandidates}
          onClose={() => setIsAddTuOpen(false)}
          onSave={handleCreateTuUser}
        />
      )}

      {isImportOpen && (
        <SdmImportDialog
          isOpen={isImportOpen}
          onClose={() => setIsImportOpen(false)}
          existingProdiList={prodiList}
          existingTuList={tuListForExport}
          onConfirmImport={handleConfirmImport}
        />
      )}
    </div>
  );
};

export default KelolaSdmSekjurPage;
