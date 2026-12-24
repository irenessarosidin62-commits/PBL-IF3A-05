import React, { useState, useEffect, useMemo } from 'react';
import { Loader2, X, Search, AlertTriangle } from 'lucide-react';
import { fetchEquivalenceCandidates } from '../../services/curriculumService';
import { getAllowedSemestersForProdi } from '../../constants/laboranCompetencyConstants';

const CurriculumFormDialog = ({
  isOpen,
  mode = 'add', // 'add' | 'edit'
  initialData = null,
  currentProdi = 'D3 Teknik Informatika',
  academicYear = '2026/2027',
  serverConflict = null,
  onClose,
  onSubmit,
  isSubmitting = false,
}) => {
  const effectiveProdi = initialData?.prodi || currentProdi || 'D3 Teknik Informatika';
  const maxSemesterForProdi = effectiveProdi.toUpperCase().startsWith('D3')
    ? 6
    : effectiveProdi.toUpperCase().startsWith('S2')
      ? 4
      : 8;

  const semesterOptions = useMemo(() => {
    const odd = getAllowedSemestersForProdi(effectiveProdi, 'Ganjil');
    const even = getAllowedSemestersForProdi(effectiveProdi, 'Genap');
    return [...odd, ...even].sort((a, b) => a - b);
  }, [effectiveProdi]);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    semester: 3,
    sks: 3,
    teoriLuring: 14,
    teoriDaring: 0,
    praktikLuring: 14,
    praktikDaring: 0,
    peserta: 90,
    kelasTeoriLuring: 3,
    kelasPraktikLuring: 3,
    peralatan: '',
  });
  const [errors, setErrors] = useState({});

  // Pengelompokan mata kuliah setara antar prodi
  const [isEquivalent, setIsEquivalent] = useState(false);
  const [equivalentCourseIds, setEquivalentCourseIds] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [isLoadingCandidates, setIsLoadingCandidates] = useState(false);
  const [candidateSearch, setCandidateSearch] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    if (mode === 'edit' && initialData) {
      setFormData({
        code: initialData.code || '',
        name: initialData.name || '',
        description: initialData.description || '',
        semester: Number(initialData.semester) || 1,
        sks: Number(initialData.sks) || 2,
        teoriLuring: Number(initialData.teoriLuring ?? initialData.sesiTeori ?? 14),
        teoriDaring: Number(initialData.teoriDaring ?? 0),
        praktikLuring: Number(initialData.praktikLuring ?? initialData.sesiPraktik ?? 14),
        praktikDaring: Number(initialData.praktikDaring ?? 0),
        peserta: Number(initialData.peserta ?? 90),
        kelasTeoriLuring: Number(initialData.kelasTeoriLuring ?? 3),
        kelasPraktikLuring: Number(initialData.kelasPraktikLuring ?? 3),
        peralatan: initialData.peralatan || '',
      });
      const existingEq = Array.isArray(initialData.equivalentCourses)
        ? initialData.equivalentCourses
        : [];
      setIsEquivalent(existingEq.length > 0);
      setEquivalentCourseIds(
        existingEq
          .map((item) => Number(item.mataKuliahId || item.id))
          .filter((id) => Number.isInteger(id) && id > 0)
      );
    } else {
      setFormData({
        code: '',
        name: '',
        description: '',
        semester: 1,
        sks: 3,
        teoriLuring: 14,
        teoriDaring: 0,
        praktikLuring: 14,
        praktikDaring: 0,
        peserta: 90,
        kelasTeoriLuring: 3,
        kelasPraktikLuring: 3,
        peralatan: '',
      });
      setIsEquivalent(false);
      setEquivalentCourseIds([]);
    }
    setCandidateSearch('');
    setErrors({});
  }, [isOpen, mode, initialData]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setIsLoadingCandidates(true);
    fetchEquivalenceCandidates({
      excludeProdi: effectiveProdi,
      academicYear,
    })
      .then((list) => {
        if (!cancelled) setCandidates(list);
      })
      .catch(() => {
        if (!cancelled) setCandidates([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingCandidates(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, effectiveProdi, academicYear]);

  const filteredCandidates = useMemo(() => {
    const q = candidateSearch.trim().toLowerCase();
    if (!q) return candidates;
    return candidates.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.prodi.toLowerCase().includes(q)
    );
  }, [candidates, candidateSearch]);

  const selectedCandidatesList = useMemo(() => {
    const idSet = new Set(equivalentCourseIds);
    return candidates.filter((c) => idSet.has(Number(c.id)));
  }, [candidates, equivalentCourseIds]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const toggleCandidate = (candidateId) => {
    const numId = Number(candidateId);
    setEquivalentCourseIds((prev) =>
      prev.includes(numId) ? prev.filter((id) => id !== numId) : [...prev, numId]
    );
    if (errors.equivalence) {
      setErrors((prev) => ({ ...prev, equivalence: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.code.trim()) {
      newErrors.code = 'Kode mata kuliah wajib diisi.';
    }
    if (!formData.name.trim()) {
      newErrors.name = 'Nama mata kuliah wajib diisi.';
    }
    const sem = Number(formData.semester);
    if (!formData.semester || isNaN(sem) || sem < 1 || sem > maxSemesterForProdi) {
      newErrors.semester = `Semester untuk ${effectiveProdi} harus antara 1 sampai ${maxSemesterForProdi}.`;
    }
    const sks = Number(formData.sks);
    if (!formData.sks || isNaN(sks) || sks < 1 || sks > 10) {
      newErrors.sks = 'SKS harus antara 1 sampai 10.';
    }
    if (isEquivalent && equivalentCourseIds.length === 0) {
      newErrors.equivalence = 'Pilih minimal 1 mata kuliah setara dari prodi lain.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const tLuring = Number(formData.teoriLuring) || 0;
    const tDaring = Number(formData.teoriDaring) || 0;
    const pLuring = Number(formData.praktikLuring) || 0;
    const pDaring = Number(formData.praktikDaring) || 0;

    onSubmit({
      ...formData,
      code: formData.code.trim().toUpperCase(),
      name: formData.name.trim(),
      description: formData.description.trim(),
      semester: Number(formData.semester),
      sks: Number(formData.sks),
      sesiTeori: tLuring + tDaring,
      sesiPraktik: pLuring + pDaring,
      teoriLuring: tLuring,
      teoriDaring: tDaring,
      praktikLuring: pLuring,
      praktikDaring: pDaring,
      peserta: Number(formData.peserta) || 90,
      kelasTeoriLuring: Number(formData.kelasTeoriLuring) || 3,
      kelasPraktikLuring: Number(formData.kelasPraktikLuring) || 3,
      peralatan: formData.peralatan.trim(),
      prodi: effectiveProdi,
      academicYear,
      isEquivalent,
      equivalentCourseIds: isEquivalent ? equivalentCourseIds : [],
    });
  };

  const isEdit = mode === 'edit';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0A2352]/60 animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="curriculum-form-dialog-title"
    >
      <div className="w-full max-w-[620px] max-h-[92vh] flex flex-col bg-white rounded-[20px] shadow-2xl relative overflow-hidden border border-[#E2E8F0] animate-in zoom-in-95">
        {/* Header */}
        <div className="px-6 sm:px-7 py-4 sm:py-5 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white">
          <div>
            <h2
              id="curriculum-form-dialog-title"
              className="text-[20px] sm:text-[22px] font-bold text-[#0D2554] tracking-tight"
            >
              {isEdit ? 'Ubah Mata Kuliah' : 'Tambah Mata Kuliah'}
            </h2>
            <p className="text-[12px] text-[#51607A] mt-0.5">
              {effectiveProdi} • Tahun Ajaran {academicYear}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            aria-label="Tutup dialog"
          >
            <X size={19} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          onSubmit={handleSubmit}
          id="curriculum-form"
          className="px-6 sm:px-7 py-5 overflow-y-auto space-y-6 flex-1 text-ink"
        >
          {/* Alert jika ada bentrok kelompok setara */}
          {serverConflict && (
            <div className="rounded-[12px] border border-[#F59E0B] bg-[#FEF3C7]/70 p-4 text-[13px] text-[#78350F]">
              <div className="flex items-start gap-2.5">
                <AlertTriangle size={18} className="shrink-0 mt-0.5 text-[#B45309]" />
                <div className="space-y-1.5">
                  <p className="font-bold">Kelompok setara bentrok dengan nilai yang sudah diisi</p>
                  <p className="text-[12.5px] leading-relaxed">{serverConflict.message}</p>
                  {Array.isArray(serverConflict.conflicts) && serverConflict.conflicts.length > 0 && (
                    <ul className="list-disc pl-4 space-y-1 text-[12px] mt-1">
                      {serverConflict.conflicts.map((cf, idx) => (
                        <li key={idx}>
                          <span className="font-semibold">
                            {cf.role} {cf.userName}
                          </span>{' '}
                          ({cf.academicYear} {cf.semester}):{' '}
                          {cf.items
                            .map((it) => `${it.prodi} [${it.code}: nilai ${it.score}]`)
                            .join(' vs ')}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 1: INFORMASI MATA KULIAH */}
          <div>
            <h3 className="text-[13px] font-extrabold text-[#0D2554] tracking-wider uppercase mb-3">
              INFORMASI MATA KULIAH
            </h3>

            {/* Row: Semester, Kode, SKS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-3.5">
              <div>
                <label className="block text-[11px] font-bold text-[#64748B] tracking-wider uppercase mb-1">
                  SEMESTER <span className="text-red-500">*</span>
                </label>
                <select
                  name="semester"
                  value={formData.semester}
                  onChange={handleChange}
                  className="w-full h-[40px] px-3 bg-white border border-[#CBD5E1] rounded-[8px] text-[14px] text-[#0F1B33] font-medium focus:outline-none focus:border-[#0045C7] focus:ring-2 focus:ring-[#0045C7]/15 transition cursor-pointer"
                >
                  {semesterOptions.map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem}
                    </option>
                  ))}
                </select>
                {errors.semester && (
                  <p className="text-red-500 text-xs mt-1 font-medium">{errors.semester}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] tracking-wider uppercase mb-1">
                  KODE <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  placeholder="IF307"
                  className={`w-full h-[40px] px-3 bg-white border rounded-[8px] text-[14px] text-[#0F1B33] font-medium focus:outline-none focus:border-[#0045C7] focus:ring-2 focus:ring-[#0045C7]/15 transition ${
                    errors.code ? 'border-red-500' : 'border-[#CBD5E1]'
                  }`}
                />
                {errors.code && (
                  <p className="text-red-500 text-xs mt-1 font-medium">{errors.code}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] tracking-wider uppercase mb-1">
                  SKS <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="sks"
                  min="1"
                  max="10"
                  value={formData.sks}
                  onChange={handleChange}
                  placeholder="3"
                  className={`w-full h-[40px] px-3 bg-white border rounded-[8px] text-[14px] text-[#0F1B33] font-medium focus:outline-none focus:border-[#0045C7] focus:ring-2 focus:ring-[#0045C7]/15 transition ${
                    errors.sks ? 'border-red-500' : 'border-[#CBD5E1]'
                  }`}
                />
                {errors.sks && (
                  <p className="text-red-500 text-xs mt-1 font-medium">{errors.sks}</p>
                )}
              </div>
            </div>

            <div className="mb-3.5">
              <label className="block text-[11px] font-bold text-[#64748B] tracking-wider uppercase mb-1">
                NAMA MATA KULIAH <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Pemrograman Mobile"
                className={`w-full h-[40px] px-3.5 bg-white border rounded-[8px] text-[14px] text-[#0F1B33] font-medium focus:outline-none focus:border-[#0045C7] focus:ring-2 focus:ring-[#0045C7]/15 transition ${
                  errors.name ? 'border-red-500' : 'border-[#CBD5E1]'
                }`}
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1 font-medium">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#64748B] tracking-wider uppercase mb-1">
                DESKRIPSI SINGKAT MATA KULIAH
              </label>
              <textarea
                name="description"
                rows="3"
                value={formData.description}
                onChange={handleChange}
                placeholder="Masukkan deskripsi capaian pembelajaran atau materi pokok mata kuliah..."
                className="w-full p-3 bg-white border border-[#CBD5E1] rounded-[8px] text-[14px] text-[#0F1B33] focus:outline-none focus:border-[#0045C7] focus:ring-2 focus:ring-[#0045C7]/15 transition leading-relaxed resize-none"
              />
            </div>
          </div>

          {/* SECTION 1B: KESETARAAN MATA KULIAH ANTAR PRODI */}
          <div className="pt-2 border-t border-gray-100">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isEquivalent}
                onChange={(e) => {
                  setIsEquivalent(e.target.checked);
                  if (!e.target.checked && errors.equivalence) {
                    setErrors((prev) => ({ ...prev, equivalence: '' }));
                  }
                }}
                className="mt-1 w-4 h-4 rounded border-[#CBD5E1] text-[#0045C7] focus:ring-[#0045C7] cursor-pointer"
              />
              <div>
                <span className="text-[13.5px] font-bold text-[#0D2554]">
                  Sama dengan prodi lain
                </span>
                <p className="text-[12px] text-[#51607A] mt-0.5 leading-snug">
                  Centang jika materi mata kuliah ini setara dengan mata kuliah di program studi lain (meskipun nama atau semesternya berbeda). Nilai kompetensi dosen/laboran akan tersinkron dalam satu kelompok.
                </p>
              </div>
            </label>

            {isEquivalent && (
              <div className="mt-3 p-3.5 rounded-[12px] border border-[#D8E0EE] bg-[#F8FAFC] space-y-2.5">
                {selectedCandidatesList.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCandidatesList.map((item) => (
                      <span
                        key={item.id}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8EEFC] text-[#0A2352] text-[11.5px] font-semibold"
                      >
                        <span>
                          {item.prodi}: {item.code} - {item.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleCandidate(item.id)}
                          className="hover:text-danger cursor-pointer"
                          aria-label={`Hapus ${item.name}`}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="relative">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8] pointer-events-none"
                  />
                  <input
                    type="text"
                    value={candidateSearch}
                    onChange={(e) => setCandidateSearch(e.target.value)}
                    placeholder="Cari prodi, kode, atau nama mata kuliah setara..."
                    className="w-full h-[36px] pl-9 pr-3 bg-white border border-[#CBD5E1] rounded-[8px] text-[13px] text-[#0F1B33] focus:outline-none focus:border-[#0045C7]"
                  />
                </div>

                <div className="max-h-[180px] overflow-y-auto divide-y divide-[#E2E8F0] bg-white border border-[#E2E8F0] rounded-[8px]">
                  {isLoadingCandidates ? (
                    <p className="p-3 text-[12.5px] text-[#51607A] text-center">
                      Memuat daftar mata kuliah prodi lain...
                    </p>
                  ) : filteredCandidates.length === 0 ? (
                    <p className="p-3 text-[12.5px] text-[#51607A] text-center">
                      Tidak ada mata kuliah yang cocok.
                    </p>
                  ) : (
                    filteredCandidates.map((cand) => {
                      const checked = equivalentCourseIds.includes(Number(cand.id));
                      return (
                        <label
                          key={cand.id}
                          className="flex items-start gap-2.5 px-3 py-2 hover:bg-[#F8FAFC] cursor-pointer text-[12.5px]"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCandidate(cand.id)}
                            className="mt-0.5 w-4 h-4 rounded border-[#CBD5E1] text-[#0045C7] cursor-pointer"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#0F1B33] leading-snug">
                              {cand.code} — {cand.name}
                            </p>
                            <p className="text-[11.5px] text-[#51607A]">
                              {cand.prodi} • Semester {cand.semester} • {cand.sks} SKS
                            </p>
                          </div>
                        </label>
                      );
                    })
                  )}
                </div>

                {errors.equivalence && (
                  <p className="text-red-500 text-xs font-medium">{errors.equivalence}</p>
                )}
              </div>
            )}
          </div>

          {/* SECTION 2: RENCANA SESI (JUMLAH PERTEMUAN) */}
          <div className="pt-2 border-t border-gray-100">
            <h3 className="text-[13px] font-extrabold text-[#0D2554] tracking-wider uppercase mb-3">
              RENCANA SESI (JUMLAH PERTEMUAN)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-[#64748B] tracking-wider uppercase mb-1">
                  TEORI – LURING
                </label>
                <input
                  type="number"
                  name="teoriLuring"
                  min="0"
                  value={formData.teoriLuring}
                  onChange={handleChange}
                  placeholder="14"
                  className="w-full h-[40px] px-3 bg-white border border-[#CBD5E1] rounded-[8px] text-[14px] text-[#0F1B33] font-medium focus:outline-none focus:border-[#0045C7] focus:ring-2 focus:ring-[#0045C7]/15 transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] tracking-wider uppercase mb-1">
                  TEORI – DARING
                </label>
                <input
                  type="number"
                  name="teoriDaring"
                  min="0"
                  value={formData.teoriDaring}
                  onChange={handleChange}
                  placeholder="0"
                  className="w-full h-[40px] px-3 bg-white border border-[#CBD5E1] rounded-[8px] text-[14px] text-[#0F1B33] font-medium focus:outline-none focus:border-[#0045C7] focus:ring-2 focus:ring-[#0045C7]/15 transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] tracking-wider uppercase mb-1">
                  PRAKTIK – LURING
                </label>
                <input
                  type="number"
                  name="praktikLuring"
                  min="0"
                  value={formData.praktikLuring}
                  onChange={handleChange}
                  placeholder="14"
                  className="w-full h-[40px] px-3 bg-white border border-[#CBD5E1] rounded-[8px] text-[14px] text-[#0F1B33] font-medium focus:outline-none focus:border-[#0045C7] focus:ring-2 focus:ring-[#0045C7]/15 transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] tracking-wider uppercase mb-1">
                  PRAKTIK – DARING
                </label>
                <input
                  type="number"
                  name="praktikDaring"
                  min="0"
                  value={formData.praktikDaring}
                  onChange={handleChange}
                  placeholder="0"
                  className="w-full h-[40px] px-3 bg-white border border-[#CBD5E1] rounded-[8px] text-[14px] text-[#0F1B33] font-medium focus:outline-none focus:border-[#0045C7] focus:ring-2 focus:ring-[#0045C7]/15 transition"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: PESERTA DAN JUMLAH KELAS */}
          <div className="pt-2 border-t border-gray-100">
            <h3 className="text-[13px] font-extrabold text-[#0D2554] tracking-wider uppercase mb-3">
              PESERTA DAN JUMLAH KELAS
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-[#64748B] tracking-wider uppercase mb-1">
                  JUMLAH PESERTA
                </label>
                <input
                  type="number"
                  name="peserta"
                  min="0"
                  value={formData.peserta}
                  onChange={handleChange}
                  placeholder="90"
                  className="w-full h-[40px] px-3 bg-white border border-[#CBD5E1] rounded-[8px] text-[14px] text-[#0F1B33] font-medium focus:outline-none focus:border-[#0045C7] focus:ring-2 focus:ring-[#0045C7]/15 transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] tracking-wider uppercase mb-1">
                  TEORI – LURING
                </label>
                <input
                  type="number"
                  name="kelasTeoriLuring"
                  min="0"
                  value={formData.kelasTeoriLuring}
                  onChange={handleChange}
                  placeholder="3"
                  className="w-full h-[40px] px-3 bg-white border border-[#CBD5E1] rounded-[8px] text-[14px] text-[#0F1B33] font-medium focus:outline-none focus:border-[#0045C7] focus:ring-2 focus:ring-[#0045C7]/15 transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] tracking-wider uppercase mb-1">
                  PRAKTIK – LURING
                </label>
                <input
                  type="number"
                  name="kelasPraktikLuring"
                  min="0"
                  value={formData.kelasPraktikLuring}
                  onChange={handleChange}
                  placeholder="3"
                  className="w-full h-[40px] px-3 bg-white border border-[#CBD5E1] rounded-[8px] text-[14px] text-[#0F1B33] font-medium focus:outline-none focus:border-[#0045C7] focus:ring-2 focus:ring-[#0045C7]/15 transition"
                />
              </div>
            </div>
          </div>

          {/* SECTION 4: KEBUTUHAN PERALATAN */}
          <div className="pt-2 border-t border-gray-100">
            <h3 className="text-[13px] font-extrabold text-[#0D2554] tracking-wider uppercase mb-3">
              KEBUTUHAN PERALATAN
            </h3>

            <div>
              <label className="block text-[11px] font-bold text-[#64748B] tracking-wider uppercase mb-1">
                DAFTAR PERALATAN
              </label>
              <input
                type="text"
                name="peralatan"
                value={formData.peralatan}
                onChange={handleChange}
                placeholder="Contoh: Laptop / PC, Android Device, Kabel USB, Server Local"
                className="w-full h-[40px] px-3.5 bg-white border border-[#CBD5E1] rounded-[8px] text-[14px] text-[#0F1B33] font-medium focus:outline-none focus:border-[#0045C7] focus:ring-2 focus:ring-[#0045C7]/15 transition"
              />
            </div>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="px-6 sm:px-7 py-4 border-t border-gray-100 flex items-center justify-end gap-3 shrink-0 bg-white">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-6 py-2 text-sm font-bold text-red-600 hover:bg-red-50 border border-red-300 rounded-[8px] transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            form="curriculum-form"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-2 text-sm font-bold text-white bg-[#0045C7] hover:bg-[#0038A8] rounded-[8px] transition-colors shadow-xs cursor-pointer disabled:opacity-60"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            <span>Simpan Mata Kuliah</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CurriculumFormDialog;
