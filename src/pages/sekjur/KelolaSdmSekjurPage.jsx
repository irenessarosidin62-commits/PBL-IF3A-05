import React, { useState, useMemo } from 'react';
import { Plus, Upload, Download, Pencil, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import SekjurNavbar from '../../components/sekjur/SekjurNavbar';
import SekjurSidebar from '../../components/sekjur/SekjurSidebar';
import Toast from '../../components/common/Toast';
import {
  ProdiFormDialog,
  GantiKpsDialog,
  TuFormDialog,
  ConfirmDeleteDialog
} from '../../components/sekjur/SdmDialogs';
import SdmImportDialog from '../../components/sekjur/SdmImportDialog';
import { exportSdmToExcel } from '../../components/sekjur/sdmExcelUtils';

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

const INITIAL_TU_LIST = [
  {
    id: 1,
    penempatan: 'TU Prodi IF',
    nama: '[Nama TU]',
    status: 'Aktif'
  },
  {
    id: 2,
    penempatan: 'TU Prodi AN',
    nama: '[Nama TU]',
    status: 'Aktif'
  },
  {
    id: 3,
    penempatan: 'TU Prodi TRM',
    nama: '[Nama TU]',
    status: 'Aktif'
  }
];

const ActionIconButtons = ({ label, onEdit, onDelete }) => (
  <div className="flex items-center gap-2">
    <button
      type="button"
      onClick={onEdit}
      title="Edit"
      aria-label={`Edit ${label}`}
      className="w-8 h-8 rounded-[8px] bg-[#EFF4FE] hover:bg-[#D6DFF8] text-[#1B4FD8] inline-flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1B4FD8]/30"
    >
      <Pencil size={15} strokeWidth={2.2} />
    </button>
    <button
      type="button"
      onClick={onDelete}
      title="Hapus"
      aria-label={`Hapus ${label}`}
      className="w-8 h-8 rounded-[8px] bg-[#FEE4E2] hover:bg-[#FECDCA] text-[#B42318] inline-flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#B42318]/30"
    >
      <Trash2 size={15} strokeWidth={2.2} />
    </button>
  </div>
);

const KelolaSdmSekjurPage = () => {
  const { user } = useAuth();
  const userName = user?.name || 'Qeysha Nadine';
  const userRole =
    user?.role === 'Sekjur' || !user ? 'Sekretaris Jurusan' : user.role;

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('sdm');

  const [prodiList, setProdiList] = useState(INITIAL_PRODI_LIST);
  const [tuList, setTuList] = useState(INITIAL_TU_LIST);

  // Dialog states
  const [isAddProdiOpen, setIsAddProdiOpen] = useState(false);
  const [editingKpsProdi, setEditingKpsProdi] = useState(null);
  const [deletingProdiItem, setDeletingProdiItem] = useState(null);
  const [tuDialogState, setTuDialogState] = useState({
    isOpen: false,
    mode: 'add',
    item: null
  });
  const [deletingTuItem, setDeletingTuItem] = useState(null);
  const [isImportOpen, setIsImportOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Summary KPI counts
  const assignedKpsCount = useMemo(
    () =>
      prodiList.filter(
        (item) => item.kps && item.kps !== 'Belum ditetapkan'
      ).length,
    [prodiList]
  );

  const activeTuCount = useMemo(
    () => tuList.filter((item) => item.status === 'Aktif').length,
    [tuList]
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

  const handleSaveKps = (prodiId, newKps) => {
    setProdiList((prev) =>
      prev.map((item) =>
        item.id === prodiId ? { ...item, kps: newKps } : item
      )
    );
    showToast('Ketua Program Studi (KPS) berhasil diperbarui!');
  };

  const handleDeleteProdi = (prodiId) => {
    setProdiList((prev) => prev.filter((item) => item.id !== prodiId));
    setDeletingProdiItem(null);
    showToast('Data program studi berhasil dihapus.');
  };

  // TU handlers
  const handleSaveTu = (tuPayload) => {
    if (tuDialogState.mode === 'edit' && tuPayload.id) {
      setTuList((prev) =>
        prev.map((item) =>
          item.id === tuPayload.id ? { ...item, ...tuPayload } : item
        )
      );
      showToast(`Data ${tuPayload.penempatan} berhasil diperbarui!`);
    } else {
      setTuList((prev) => [
        ...prev,
        {
          id: Date.now(),
          penempatan: tuPayload.penempatan,
          nama: tuPayload.nama,
          status: tuPayload.status
        }
      ]);
      showToast(`Tenaga Administrasi "${tuPayload.penempatan}" berhasil ditambahkan!`);
    }
  };

  const handleDeleteTu = (tuId) => {
    setTuList((prev) => prev.filter((item) => item.id !== tuId));
    setDeletingTuItem(null);
    showToast('Data Tenaga Administrasi berhasil dihapus.');
  };

  // Excel Export & Import handlers
  const handleExportExcel = () => {
    if (prodiList.length === 0 && tuList.length === 0) {
      showToast('Tidak ada data SDM Jurusan untuk diekspor.', 'error');
      return;
    }

    try {
      exportSdmToExcel(prodiList, tuList);
      showToast('Data SDM Jurusan berhasil diekspor ke Data_SDM_Jurusan.xlsx!');
    } catch {
      showToast('Gagal mengekspor data SDM Jurusan ke Excel.', 'error');
    }
  };

  const handleConfirmImport = ({ prodiItems = [], tuItems = [] }) => {
    const baseId = Date.now();

    if (prodiItems.length > 0) {
      setProdiList((prev) => [
        ...prev,
        ...prodiItems.map((item, idx) => ({
          id: baseId + idx,
          ...item
        }))
      ]);
    }

    if (tuItems.length > 0) {
      setTuList((prev) => [
        ...prev,
        ...tuItems.map((item, idx) => ({
          id: baseId + 1000 + idx,
          ...item
        }))
      ]);
    }

    const parts = [];
    if (prodiItems.length > 0) parts.push(`${prodiItems.length} data Prodi & KPS`);
    if (tuItems.length > 0) parts.push(`${tuItems.length} data TU`);
    showToast(`Berhasil mengimpor ${parts.join(' dan ')}!`);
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
                  className="h-[42px] px-4.5 bg-[#1B4FD8] hover:bg-[#153EB5] text-white font-bold text-[13.5px] rounded-[10px] shadow-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1B4FD8] shrink-0 self-start sm:self-auto whitespace-nowrap"
                >
                  <Plus size={17} strokeWidth={2.5} />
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
                        <th scope="col" className="py-3.5 px-4 min-w-[220px]">
                          KPS
                        </th>
                        <th scope="col" className="py-3.5 px-4 w-32">
                          AKSI
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {prodiList.length > 0 ? (
                        prodiList.map((item) => (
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
                            <td className="py-3.5 px-4 text-[#51607A] font-medium">
                              {item.kps}
                            </td>
                            <td className="py-3.5 px-4">
                              <ActionIconButtons
                                label={`${item.nama} (${item.kode})`}
                                onEdit={() => setEditingKpsProdi(item)}
                                onDelete={() => setDeletingProdiItem(item)}
                              />
                            </td>
                          </tr>
                        ))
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

            {/* Card 2: Tenaga Administrasi (TU) */}
            <section className="bg-white rounded-[16px] border border-[#D8E0EE] p-5 sm:p-6 shadow-[0_2px_12px_rgba(10,35,82,0.03)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <h3 className="text-[17px] sm:text-[18px] font-bold text-[#0A2352] leading-tight">
                    Tenaga Administrasi (TU)
                  </h3>
                  <p className="text-[13px] text-[#51607A] mt-1">
                    Perbarui data saat ada rotasi TU. TU yang aktif mengisi matriks kompetensi.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setTuDialogState({ isOpen: true, mode: 'add', item: null })
                  }
                  className="h-[42px] px-4.5 bg-[#1B4FD8] hover:bg-[#153EB5] text-white font-bold text-[13.5px] rounded-[10px] shadow-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1B4FD8] shrink-0 self-start sm:self-auto whitespace-nowrap"
                >
                  <Plus size={17} strokeWidth={2.5} />
                  <span>Tambah TU</span>
                </button>
              </div>

              <div className="border border-[#E2E8F0] rounded-[12px] overflow-hidden bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left border-collapse text-[13.5px]">
                    <thead>
                      <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#51607A] font-bold text-[11.5px] uppercase tracking-wider">
                        <th scope="col" className="py-3.5 px-4 min-w-[160px]">
                          PENEMPATAN
                        </th>
                        <th scope="col" className="py-3.5 px-4 min-w-[180px]">
                          NAMA
                        </th>
                        <th scope="col" className="py-3.5 px-4 w-32">
                          STATUS
                        </th>
                        <th scope="col" className="py-3.5 px-4 w-32">
                          AKSI
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {tuList.length > 0 ? (
                        tuList.map((item) => {
                          const isActive = item.status === 'Aktif';
                          return (
                            <tr
                              key={item.id}
                              className="hover:bg-[#F8FAFC]/80 transition-colors"
                            >
                              <td className="py-3.5 px-4 font-bold text-[#0F1B33]">
                                {item.penempatan}
                              </td>
                              <td className="py-3.5 px-4 text-[#51607A] font-medium">
                                {item.nama}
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
                              <td className="py-3.5 px-4">
                                <ActionIconButtons
                                  label={`${item.penempatan} (${item.nama})`}
                                  onEdit={() =>
                                    setTuDialogState({
                                      isOpen: true,
                                      mode: 'edit',
                                      item
                                    })
                                  }
                                  onDelete={() => setDeletingTuItem(item)}
                                />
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
                            Belum ada data Tenaga Administrasi (TU).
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

      {editingKpsProdi && (
        <GantiKpsDialog
          key={editingKpsProdi.id}
          isOpen={Boolean(editingKpsProdi)}
          prodi={editingKpsProdi}
          onClose={() => setEditingKpsProdi(null)}
          onSave={handleSaveKps}
        />
      )}

      {deletingProdiItem && (
        <ConfirmDeleteDialog
          isOpen={Boolean(deletingProdiItem)}
          title="Hapus Program Studi"
          subtitle="Konfirmasi penghapusan data program studi"
          itemLabel={`${deletingProdiItem.nama} (${deletingProdiItem.kode})`}
          onClose={() => setDeletingProdiItem(null)}
          onConfirm={() => handleDeleteProdi(deletingProdiItem.id)}
        />
      )}

      {tuDialogState.isOpen && (
        <TuFormDialog
          key={tuDialogState.item?.id || 'new-tu'}
          isOpen={tuDialogState.isOpen}
          mode={tuDialogState.mode}
          initialTu={tuDialogState.item}
          onClose={() =>
            setTuDialogState({ isOpen: false, mode: 'add', item: null })
          }
          onSave={handleSaveTu}
        />
      )}

      {deletingTuItem && (
        <ConfirmDeleteDialog
          isOpen={Boolean(deletingTuItem)}
          title="Hapus Data TU"
          subtitle="Konfirmasi penghapusan penempatan TU"
          itemLabel={`${deletingTuItem.penempatan} (${deletingTuItem.nama})`}
          onClose={() => setDeletingTuItem(null)}
          onConfirm={() => handleDeleteTu(deletingTuItem.id)}
        />
      )}

      {isImportOpen && (
        <SdmImportDialog
          isOpen={isImportOpen}
          onClose={() => setIsImportOpen(false)}
          existingProdiList={prodiList}
          existingTuList={tuList}
          onConfirmImport={handleConfirmImport}
        />
      )}
    </div>
  );
};

export default KelolaSdmSekjurPage;
