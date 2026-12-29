import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Check, AlertTriangle } from 'lucide-react';
import { TI_ALL_LECTURERS } from '../../constants/tiUsersCatalog';

const PRESET_DOSEN_KPS = TI_ALL_LECTURERS.map((u) => u.name);

const ModalShell = ({ isOpen, onClose, title, subtitle, maxWidth = 'max-w-lg', children }) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shellContent = (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-[#0A2352]/60 animate-backdrop-fade font-sans"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`my-auto bg-white rounded-[16px] border border-[#D8E0EE] shadow-2xl w-full ${maxWidth} overflow-hidden animate-scale-up`}
      >
        {title && (
          <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#E2E8F0] bg-[#F8FAFC]">
            <div>
              <h3 className="text-[17px] font-bold text-[#0A2352] leading-tight">
                {title}
              </h3>
              {subtitle && (
                <p className="text-[12.5px] text-[#51607A] mt-0.5">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-[#51607A] hover:text-[#0A2352] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              aria-label="Tutup dialog"
            >
              <X size={18} />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(shellContent, document.body)
    : shellContent;
};

export const ProdiFormDialog = ({ isOpen, onClose, onSave, existingCodes = [] }) => {
  const [kode, setKode] = useState('');
  const [nama, setNama] = useState('');
  const [kps, setKps] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanKode = kode.trim().toUpperCase();
    const cleanNama = nama.trim();
    const cleanKps = kps.trim();

    if (!cleanKode || !cleanNama) {
      setError('Kode dan nama program studi wajib diisi.');
      return;
    }

    if (existingCodes.includes(cleanKode)) {
      setError(`Kode prodi "${cleanKode}" sudah terdaftar.`);
      return;
    }

    onSave({
      kode: cleanKode,
      nama: cleanNama,
      kps: cleanKps || 'Belum ditetapkan'
    });
    onClose();
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Tambah Program Studi"
      subtitle="Tambahkan program studi baru beserta KPS yang ditugaskan"
    >
      <form onSubmit={handleSubmit}>
        <div className="p-6 space-y-4">
          {error && (
            <div className="px-3.5 py-2.5 bg-[#FEE4E2] border border-[#FECACA] rounded-[10px] text-[12.5px] font-medium text-[#B42318]">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="prodi-kode-input"
              className="block text-[13px] font-bold text-[#0F1B33] mb-1.5"
            >
              Kode Prodi
            </label>
            <input
              id="prodi-kode-input"
              type="text"
              value={kode}
              onChange={(e) => {
                setKode(e.target.value);
                setError('');
              }}
              placeholder="Contoh: RKS"
              maxLength={10}
              className="w-full h-[42px] px-3.5 border border-[#CBD5E1] rounded-[10px] text-[13.5px] text-[#0F1B33] uppercase focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] transition-all"
              required
            />
          </div>

          <div>
            <label
              htmlFor="prodi-nama-input"
              className="block text-[13px] font-bold text-[#0F1B33] mb-1.5"
            >
              Nama Program Studi
            </label>
            <input
              id="prodi-nama-input"
              type="text"
              value={nama}
              onChange={(e) => {
                setNama(e.target.value);
                setError('');
              }}
              placeholder="Contoh: Rekayasa Keamanan Siber"
              className="w-full h-[42px] px-3.5 border border-[#CBD5E1] rounded-[10px] text-[13.5px] text-[#0F1B33] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] transition-all"
              required
            />
          </div>

          <div>
            <label
              htmlFor="prodi-kps-input"
              className="block text-[13px] font-bold text-[#0F1B33] mb-1.5"
            >
              Ketua Program Studi (KPS)
            </label>
            <input
              id="prodi-kps-input"
              type="text"
              value={kps}
              onChange={(e) => setKps(e.target.value)}
              placeholder="Masukkan nama KPS (opsional)"
              className="w-full h-[42px] px-3.5 border border-[#CBD5E1] rounded-[10px] text-[13.5px] text-[#0F1B33] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] transition-all"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-[#D8E0EE] text-[#51607A] hover:bg-white hover:text-[#0F1B33] font-semibold text-[13.5px] rounded-[9px] transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13.5px] rounded-[9px] shadow-xs transition-colors cursor-pointer"
          >
            <Check size={16} strokeWidth={2.5} />
            Simpan Prodi
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export const GantiKpsDialog = ({ isOpen, onClose, prodi, onSave }) => {
  const [selectedKps, setSelectedKps] = useState(prodi?.kps || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = selectedKps.trim();
    if (!clean) return;
    onSave(prodi.id, clean);
    onClose();
  };

  return (
    <ModalShell
      isOpen={isOpen && Boolean(prodi)}
      onClose={onClose}
      title="Ganti Ketua Program Studi (KPS)"
      subtitle="Tetapkan pejabat KPS yang baru untuk program studi ini"
    >
      <form onSubmit={handleSubmit}>
        <div className="p-6 space-y-4">
          {prodi && (
            <div className="p-3.5 bg-[#F3F6FB] rounded-[10px] border border-[#E2E8F0] flex items-center justify-between gap-3">
              <div>
                <span className="text-[11.5px] font-bold text-[#1B4FD8] uppercase">
                  Kode {prodi.kode}
                </span>
                <h4 className="font-bold text-[14.5px] text-[#0F1B33]">
                  {prodi.nama}
                </h4>
              </div>
              <div className="text-right">
                <span className="text-[11px] font-semibold text-[#51607A] block">
                  KPS Saat Ini
                </span>
                <span className="text-[12.5px] font-semibold text-[#0A2352]">
                  {prodi.kps}
                </span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-bold text-[#51607A] uppercase tracking-wider mb-2">
              Pilih Kandidat Dosen
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_DOSEN_KPS.map((dosen) => (
                <button
                  key={dosen}
                  type="button"
                  onClick={() => setSelectedKps(dosen)}
                  className={`text-[12px] px-2.5 py-1.5 rounded-[8px] transition-colors border cursor-pointer ${
                    selectedKps === dosen
                      ? 'bg-[#E8EEFC] border-[#1B4FD8] text-[#1B4FD8] font-bold'
                      : 'bg-white border-[#D8E0EE] text-[#51607A] hover:bg-slate-50'
                  }`}
                >
                  {dosen}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="kps-name-input"
              className="block text-[13px] font-bold text-[#0F1B33] mb-1.5"
            >
              Nama KPS Baru
            </label>
            <input
              id="kps-name-input"
              type="text"
              value={selectedKps}
              onChange={(e) => setSelectedKps(e.target.value)}
              placeholder="Masukkan nama lengkap beserta gelar"
              className="w-full h-[42px] px-3.5 border border-[#CBD5E1] rounded-[10px] text-[13.5px] text-[#0F1B33] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] transition-all"
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-[#D8E0EE] text-[#51607A] hover:bg-white hover:text-[#0F1B33] font-semibold text-[13.5px] rounded-[9px] transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13.5px] rounded-[9px] shadow-xs transition-colors cursor-pointer"
          >
            <Check size={16} strokeWidth={2.5} />
            Simpan Perubahan
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export const TuFormDialog = ({ isOpen, mode = 'add', initialTu, onClose, onSave }) => {
  const [penempatan, setPenempatan] = useState(initialTu?.penempatan || '');
  const [nama, setNama] = useState(initialTu?.nama || '');
  const [status, setStatus] = useState(initialTu?.status || 'Aktif');

  const isEdit = mode === 'edit';

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanPenempatan = penempatan.trim();
    const cleanNama = nama.trim();
    if (!cleanPenempatan || !cleanNama) return;

    onSave({
      ...(initialTu || {}),
      penempatan: cleanPenempatan,
      nama: cleanNama,
      status
    });
    onClose();
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Ganti Tenaga Administrasi (TU)' : 'Tambah Tenaga Administrasi (TU)'}
      subtitle={
        isEdit
          ? 'Perbarui data rotasi dan status keaktifan TU'
          : 'Tambahkan penempatan Tenaga Administrasi baru'
      }
    >
      <form onSubmit={handleSubmit}>
        <div className="p-6 space-y-4">
          <div>
            <label
              htmlFor="tu-penempatan-input"
              className="block text-[13px] font-bold text-[#0F1B33] mb-1.5"
            >
              Penempatan
            </label>
            <input
              id="tu-penempatan-input"
              type="text"
              value={penempatan}
              onChange={(e) => setPenempatan(e.target.value)}
              placeholder="Contoh: TU Prodi TKO"
              className="w-full h-[42px] px-3.5 border border-[#CBD5E1] rounded-[10px] text-[13.5px] text-[#0F1B33] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] transition-all"
              required
            />
          </div>

          <div>
            <label
              htmlFor="tu-nama-input"
              className="block text-[13px] font-bold text-[#0F1B33] mb-1.5"
            >
              Nama TU
            </label>
            <input
              id="tu-nama-input"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Irenessa Rosidin"
              className="w-full h-[42px] px-3.5 border border-[#CBD5E1] rounded-[10px] text-[13.5px] text-[#0F1B33] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] transition-all"
              required
            />
          </div>

          <div>
            <label
              htmlFor="tu-status-select"
              className="block text-[13px] font-bold text-[#0F1B33] mb-1.5"
            >
              Status
            </label>
            <select
              id="tu-status-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full h-[42px] px-3.5 bg-white border border-[#CBD5E1] rounded-[10px] text-[13.5px] font-medium text-[#0F1B33] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] transition-all cursor-pointer"
            >
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-[#D8E0EE] text-[#51607A] hover:bg-white hover:text-[#0F1B33] font-semibold text-[13.5px] rounded-[9px] transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13.5px] rounded-[9px] shadow-xs transition-colors cursor-pointer"
          >
            <Check size={16} strokeWidth={2.5} />
            {isEdit ? 'Simpan Perubahan' : 'Tambah TU'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export const AddTuUserDialog = ({
  isOpen,
  jurusan = 'Teknik Informatika',
  candidates = [],
  isLoadingCandidates = false,
  onClose,
  onSave
}) => {
  const [selectedUserId, setSelectedUserId] = useState('');
  const [status, setStatus] = useState('Aktif');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const selectedCandidate =
    candidates.find((c) => String(c.id) === String(selectedUserId)) || null;

  const handleSelectUser = (nextId) => {
    setSelectedUserId(nextId);
    setError('');
    const found = candidates.find((c) => String(c.id) === String(nextId));
    if (found?.status) {
      setStatus(found.status);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUserId) {
      setError('Silakan pilih nama TU dari data akun Admin.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      await onSave({
        userId: Number(selectedUserId),
        status
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal menambahkan Tenaga Administrasi (TU).');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Tambah Tenaga Administrasi (TU)"
      subtitle={`Pilih akun TU dari Admin untuk Jurusan ${jurusan}`}
    >
      <form onSubmit={handleSubmit}>
        <div className="p-6 space-y-4">
          {error && (
            <div className="px-3.5 py-2.5 bg-[#FEE4E2] border border-[#FECACA] rounded-[10px] text-[12.5px] font-medium text-[#B42318]">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="add-tu-name-select"
              className="block text-[13px] font-bold text-[#0F1B33] mb-1.5"
            >
              Nama Lengkap
            </label>
            <select
              id="add-tu-name-select"
              value={selectedUserId}
              onChange={(e) => handleSelectUser(e.target.value)}
              disabled={isLoadingCandidates || isSubmitting}
              className="w-full h-[42px] px-3.5 bg-white border border-[#CBD5E1] rounded-[10px] text-[13.5px] font-medium text-[#0F1B33] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] transition-all cursor-pointer disabled:bg-slate-100 disabled:cursor-not-allowed"
              required
            >
              <option value="">
                {isLoadingCandidates
                  ? 'Memuat daftar TU dari Admin...'
                  : candidates.length === 0
                    ? 'Belum ada akun TU dari Admin'
                    : 'Pilih nama TU'}
              </option>
              {candidates.map((candidate) => (
                <option key={candidate.id} value={String(candidate.id)}>
                  {candidate.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="add-tu-email"
              className="block text-[13px] font-bold text-[#0F1B33] mb-1.5"
            >
              Email
            </label>
            <input
              id="add-tu-email"
              type="email"
              value={selectedCandidate?.email || ''}
              readOnly
              placeholder="Terisi otomatis sesuai nama yang dipilih"
              className="w-full h-[42px] px-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[13.5px] text-[#51607A] focus:outline-none cursor-default"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="add-tu-nip"
                className="block text-[13px] font-bold text-[#0F1B33] mb-1.5"
              >
                NIP / NIK
              </label>
              <input
                id="add-tu-nip"
                type="text"
                value={
                  selectedCandidate
                    ? selectedCandidate.nik || selectedCandidate.nip || '-'
                    : ''
                }
                readOnly
                placeholder="Terisi otomatis"
                className="w-full h-[42px] px-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[13.5px] text-[#51607A] focus:outline-none cursor-default"
              />
            </div>

            <div>
              <label
                htmlFor="add-tu-status"
                className="block text-[13px] font-bold text-[#0F1B33] mb-1.5"
              >
                Status
              </label>
              <select
                id="add-tu-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                disabled={isSubmitting}
                className="w-full h-[42px] px-3.5 bg-white border border-[#CBD5E1] rounded-[10px] text-[13.5px] font-medium text-[#0F1B33] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] transition-all cursor-pointer"
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>
          </div>

          <p className="text-[12px] text-[#51607A]">
            Data nama, NIP/NIK, dan email diambil langsung dari akun berperan Tata Usaha yang dibuat Admin.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 border border-[#D8E0EE] text-[#51607A] hover:bg-white hover:text-[#0F1B33] font-semibold text-[13.5px] rounded-[9px] transition-colors cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSubmitting || isLoadingCandidates || !selectedUserId}
            className="flex items-center gap-2 px-5 py-2 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13.5px] rounded-[9px] shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Check size={16} strokeWidth={2.5} />
            {isSubmitting ? 'Menyimpan...' : 'Simpan TU'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export const ConfirmDeleteDialog = ({
  isOpen,
  title,
  subtitle,
  itemLabel,
  onClose,
  onConfirm
}) => (
  <ModalShell isOpen={isOpen} onClose={onClose} maxWidth="max-w-[440px]">
    <div className="p-6 sm:p-7">
      <div className="flex items-center gap-3.5 mb-4">
        <div className="w-11 h-11 rounded-full bg-[#FEE4E2] text-[#B42318] flex items-center justify-center shrink-0">
          <AlertTriangle size={22} />
        </div>
        <div>
          <h3 className="text-[18px] font-bold text-[#0A2352] leading-tight">
            {title}
          </h3>
          <p className="text-[13px] text-[#51607A] mt-0.5">{subtitle}</p>
        </div>
      </div>

      <p className="text-[14px] text-[#0F1B33] leading-relaxed mb-6">
        Apakah Anda yakin ingin menghapus data{' '}
        <span className="font-bold text-[#0A2352]">{itemLabel}</span>? Tindakan ini
        tidak dapat dibatalkan.
      </p>

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="h-[42px] px-5 border border-[#D8E0EE] rounded-[10px] text-[#0F1B33] font-semibold text-[13.5px] hover:bg-slate-50 transition-colors cursor-pointer"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="h-[42px] px-5 bg-[#B42318] hover:bg-[#9B1C1C] text-white font-bold text-[13.5px] rounded-[10px] transition-colors cursor-pointer"
        >
          Hapus
        </button>
      </div>
    </div>
  </ModalShell>
);
