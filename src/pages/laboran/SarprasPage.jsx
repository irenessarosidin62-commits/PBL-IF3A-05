import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronDown, Tags } from 'lucide-react';
import LaboranLayout from '../../components/laboran/LaboranLayout';
import SarprasTable from '../../components/laboran/SarprasTable';
import SarprasPagination from '../../components/laboran/SarprasPagination';
import SarprasFormDialog from '../../components/laboran/SarprasFormDialog';
import SarprasImportDialog from '../../components/laboran/SarprasImportDialog';
import SarprasCategoryDialog from '../../components/laboran/SarprasCategoryDialog';
import Toast from '../../components/common/Toast';
import {
  DEFAULT_ROOM_CATEGORIES,
  SARPRAS_FILTER_STATUSES,
  SARPRAS_PAGE_SIZE,
} from '../../constants/sarprasConstants';
import {
  fetchRooms,
  createRoom,
  updateRoom,
  fetchCategories,
  addCategory,
  renameCategory,
  exportSarprasToExcel,
} from '../../services/sarprasService';

const SarprasPage = () => {
  const [rooms, setRooms] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_ROOM_CATEGORIES);
  const [isLoading, setIsLoading] = useState(true);

  // Search, Filter & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua Kategori');
  const [selectedStatus, setSelectedStatus] = useState('Semua Status');
  const [currentPage, setCurrentPage] = useState(1);

  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const categoryDropdownRef = useRef(null);
  const statusDropdownRef = useRef(null);

  // Dialog & Toast states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState('add'); // 'add' | 'edit'
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);

  const [toast, setToast] = useState({ message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [roomsData, categoriesData] = await Promise.all([
        fetchRooms(),
        fetchCategories(),
      ]);
      setRooms(roomsData);
      setCategories(categoriesData);
    } catch {
      showToast('Gagal memuat data sarana dan prasarana.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Click outside dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(e.target)
      ) {
        setIsCategoryDropdownOpen(false);
      }
      if (
        statusDropdownRef.current &&
        !statusDropdownRef.current.contains(e.target)
      ) {
        setIsStatusDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered rooms logic: searches code, name, building, floor, facilities; filters category & status
  const filteredRooms = rooms.filter((room) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (room.code || '').toLowerCase().includes(q) ||
      (room.name || '').toLowerCase().includes(q) ||
      (room.facilities || '').toLowerCase().includes(q) ||
      (room.building || '').toLowerCase().includes(q) ||
      `lantai ${room.floor}`.toLowerCase().includes(q) ||
      `${room.building || ''}, lantai ${room.floor}`.toLowerCase().includes(q);

    const matchesCategory =
      selectedCategory === 'Semua Kategori' ||
      room.category === selectedCategory;

    const matchesStatus =
      selectedStatus === 'Semua Status' || room.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const totalItems = filteredRooms.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / SARPRAS_PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedRooms = filteredRooms.slice(
    (safeCurrentPage - 1) * SARPRAS_PAGE_SIZE,
    safeCurrentPage * SARPRAS_PAGE_SIZE
  );

  const filterCategoryOptions = ['Semua Kategori', ...categories];
  const selectedStatusOption =
    SARPRAS_FILTER_STATUSES.find((s) => s.value === selectedStatus) ||
    SARPRAS_FILTER_STATUSES[0];

  const handleOpenAdd = () => {
    setSelectedRoom(null);
    setDialogMode('add');
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (room) => {
    setSelectedRoom(room);
    setDialogMode('edit');
    setIsDialogOpen(true);
  };

  const handleDialogSubmit = async (formData, setErrors) => {
    setIsSubmitting(true);
    try {
      if (dialogMode === 'add') {
        await createRoom(formData);
        showToast('Data sarana dan prasarana berhasil ditambahkan.');
      } else {
        await updateRoom(selectedRoom.id, formData);
        showToast('Data sarana dan prasarana berhasil diperbarui.');
      }
      setIsDialogOpen(false);
      loadData();
    } catch (err) {
      if (err.message && err.message.includes('Kode ruang')) {
        setErrors((prev) => ({ ...prev, code: err.message }));
      } else {
        setErrors((prev) => ({
          ...prev,
          general: err.message || 'Gagal menyimpan data.',
        }));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExport = () => {
    if (filteredRooms.length === 0) {
      showToast('Tidak ada data yang cocok dengan filter untuk diekspor.', 'error');
      return;
    }
    try {
      exportSarprasToExcel(filteredRooms);
      showToast(
        `${filteredRooms.length} data sarana dan prasarana berhasil diekspor.`
      );
    } catch {
      showToast('Gagal mengekspor data sarana dan prasarana.', 'error');
    }
  };

  const handleImportSuccess = (count) => {
    showToast(`${count} data sarana dan prasarana berhasil diimpor.`);
    setCurrentPage(1);
    loadData();
  };

  const handleAddCategory = async (name) => {
    const updated = await addCategory(name);
    setCategories(updated);
    showToast(`Kategori "${name}" berhasil ditambahkan.`);
  };

  const handleRenameCategory = async (oldName, newName) => {
    const updated = await renameCategory(oldName, newName);
    setCategories(updated);
    if (selectedCategory === oldName) {
      setSelectedCategory(newName);
    }
    const updatedRooms = await fetchRooms();
    setRooms(updatedRooms);
    showToast(`Kategori "${oldName}" berhasil diubah menjadi "${newName}".`);
  };

  return (
    <LaboranLayout>
      {/* Title & Action Buttons Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-[26px] sm:text-[28px] font-bold text-navy leading-tight">
            Sarana dan Prasarana
          </h2>
          <p className="text-[14px] sm:text-[15px] text-slate mt-1 font-normal">
            Kelola data ruang kelas, laboratorium, dan peralatan pendukung PBM.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsCategoryDialogOpen(true)}
            className="h-[44px] px-4 bg-white border border-line hover:bg-slate/5 text-navy font-semibold text-[14px] rounded-[10px] transition-colors cursor-pointer inline-flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-royal-blue"
          >
            <Tags size={16} />
            <span>Kelola Kategori</span>
          </button>

          <button
            type="button"
            onClick={() => setIsImportDialogOpen(true)}
            className="h-[44px] px-5 bg-amber hover:bg-[#FFBA3D] text-amber-ink font-bold text-[14px] rounded-[10px] transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber"
          >
            Impor Excel
          </button>

          <button
            type="button"
            onClick={handleExport}
            className="h-[44px] px-5 bg-amber hover:bg-[#FFBA3D] text-amber-ink font-bold text-[14px] rounded-[10px] transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber"
          >
            Ekspor Excel
          </button>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="h-[44px] px-5 bg-royal-blue hover:bg-[#153eb5] active:scale-[0.98] text-white font-bold text-[14px] rounded-[10px] transition-all duration-200 cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-royal-blue inline-flex items-center"
          >
            <span>+ Tambah Data</span>
          </button>
        </div>
      </div>

      {/* Filter Row: Pencarian + Dropdown Kategori + Dropdown Status */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3.5 mb-6">
        {/* Input Pencarian */}
        <div className="flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari kode, nama, atau lokasi ruang"
            className="w-full h-[44px] bg-white border border-line rounded-[10px] px-4 text-[13px] sm:text-[14px] text-ink placeholder:text-slate/60 focus:outline-none focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20 transition-all"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
          {/* Dropdown Kategori */}
          <div className="relative min-w-[205px]" ref={categoryDropdownRef}>
            <button
              type="button"
              onClick={() => {
                setIsCategoryDropdownOpen((prev) => !prev);
                setIsStatusDropdownOpen(false);
              }}
              className={`w-full h-[44px] bg-white border rounded-[10px] px-4 flex items-center justify-between text-[13px] sm:text-[14px] text-ink focus:outline-none focus:ring-2 transition-all cursor-pointer ${
                isCategoryDropdownOpen
                  ? 'border-royal-blue ring-2 ring-royal-blue/20'
                  : 'border-line hover:border-slate/40'
              }`}
              aria-haspopup="listbox"
              aria-expanded={isCategoryDropdownOpen}
            >
              <span className="font-semibold truncate">{selectedCategory}</span>
              <ChevronDown
                size={18}
                className={`text-slate shrink-0 ml-2 transition-transform duration-200 ${
                  isCategoryDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isCategoryDropdownOpen && (
              <div
                className="absolute right-0 mt-1.5 w-full bg-white border border-line rounded-[12px] p-1.5 shadow-xl z-30 animate-fade-in space-y-1 max-h-64 overflow-y-auto"
                role="listbox"
              >
                {filterCategoryOptions.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setCurrentPage(1);
                        setIsCategoryDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-[8px] text-[13px] transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-tint text-royal-blue font-semibold border border-royal-blue/50'
                          : 'text-ink font-normal hover:bg-slate/5'
                      }`}
                      role="option"
                      aria-selected={isSelected}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Dropdown Status (FR-22) */}
          <div className="relative min-w-[205px]" ref={statusDropdownRef}>
            <button
              type="button"
              onClick={() => {
                setIsStatusDropdownOpen((prev) => !prev);
                setIsCategoryDropdownOpen(false);
              }}
              className={`w-full h-[44px] bg-white border rounded-[10px] px-4 flex items-center justify-between text-[13px] sm:text-[14px] text-ink focus:outline-none focus:ring-2 transition-all cursor-pointer ${
                isStatusDropdownOpen
                  ? 'border-royal-blue ring-2 ring-royal-blue/20'
                  : 'border-line hover:border-slate/40'
              }`}
              aria-haspopup="listbox"
              aria-expanded={isStatusDropdownOpen}
            >
              <span className="flex items-center gap-2 font-semibold truncate">
                {selectedStatusOption.dotColor && (
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: selectedStatusOption.dotColor }}
                  />
                )}
                <span>{selectedStatusOption.label}</span>
              </span>
              <ChevronDown
                size={18}
                className={`text-slate shrink-0 ml-2 transition-transform duration-200 ${
                  isStatusDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isStatusDropdownOpen && (
              <div
                className="absolute right-0 mt-1.5 w-full bg-white border border-line rounded-[12px] p-1.5 shadow-xl z-30 animate-fade-in space-y-1"
                role="listbox"
              >
                {SARPRAS_FILTER_STATUSES.map((st) => {
                  const isSelected = selectedStatus === st.value;
                  return (
                    <button
                      key={st.value}
                      type="button"
                      onClick={() => {
                        setSelectedStatus(st.value);
                        setCurrentPage(1);
                        setIsStatusDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-[8px] text-[13px] transition-colors flex items-center gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-tint text-royal-blue font-semibold border border-royal-blue/50'
                          : 'text-ink font-normal hover:bg-slate/5'
                      }`}
                      role="option"
                      aria-selected={isSelected}
                    >
                      {st.dotColor && (
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: st.dotColor }}
                        />
                      )}
                      <span>{st.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <SarprasTable
        rooms={paginatedRooms}
        onEdit={handleOpenEdit}
        showActions={true}
        isLoading={isLoading}
        currentPage={safeCurrentPage}
        pageSize={SARPRAS_PAGE_SIZE}
      />

      {/* Pagination */}
      <SarprasPagination
        currentPage={safeCurrentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={SARPRAS_PAGE_SIZE}
        onPageChange={(page) => setCurrentPage(page)}
      />

      {/* Modal Tambah / Ubah */}
      {isDialogOpen && (
        <SarprasFormDialog
          key={`${dialogMode}-${selectedRoom?.id || 'new'}`}
          isOpen={isDialogOpen}
          mode={dialogMode}
          initialData={selectedRoom}
          categories={categories}
          existingRooms={rooms}
          onClose={() => setIsDialogOpen(false)}
          onSubmit={handleDialogSubmit}
          isSubmitting={isSubmitting}
        />
      )}

      {/* Modal Impor Excel */}
      {isImportDialogOpen && (
        <SarprasImportDialog
          isOpen={isImportDialogOpen}
          categories={categories}
          onClose={() => setIsImportDialogOpen(false)}
          onSuccess={handleImportSuccess}
        />
      )}

      {/* Modal Kelola Kategori Ruang */}
      {isCategoryDialogOpen && (
        <SarprasCategoryDialog
          isOpen={isCategoryDialogOpen}
          categories={categories}
          onClose={() => setIsCategoryDialogOpen(false)}
          onAddCategory={handleAddCategory}
          onRenameCategory={handleRenameCategory}
        />
      )}

      {/* Toast */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </LaboranLayout>
  );
};

export default SarprasPage;
