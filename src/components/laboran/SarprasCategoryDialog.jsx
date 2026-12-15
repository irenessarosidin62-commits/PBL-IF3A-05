import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Pencil, Check, X, Plus, Loader2 } from 'lucide-react';

const SarprasCategoryDialog = ({
  isOpen,
  categories = [],
  onClose,
  onAddCategory,
  onRenameCategory,
}) => {
  const [newCategoryName, setNewCategoryName] = useState('');
  const [addError, setAddError] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const [editingName, setEditingName] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [editError, setEditError] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const addInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (editingName !== null) {
          setEditingName(null);
          setEditError('');
        } else {
          onClose();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, editingName, onClose]);

  if (!isOpen) return null;

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setAddError('Nama kategori wajib diisi.');
      return;
    }

    setIsAdding(true);
    setAddError('');
    try {
      await onAddCategory(trimmed);
      setNewCategoryName('');
      addInputRef.current?.focus();
    } catch (err) {
      setAddError(err.message || 'Gagal menambah kategori.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleStartEdit = (catName) => {
    setEditingName(catName);
    setEditValue(catName);
    setEditError('');
  };

  const handleCancelEdit = () => {
    setEditingName(null);
    setEditValue('');
    setEditError('');
  };

  const handleSaveEdit = async (oldName) => {
    const trimmed = editValue.trim();
    if (!trimmed) {
      setEditError('Nama kategori wajib diisi.');
      return;
    }

    if (trimmed === oldName) {
      handleCancelEdit();
      return;
    }

    setIsSavingEdit(true);
    setEditError('');
    try {
      await onRenameCategory(oldName, trimmed);
      setEditingName(null);
      setEditValue('');
    } catch (err) {
      setEditError(err.message || 'Gagal mengubah nama kategori.');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const dialogContent = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A2352]/60 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-dialog-title"
    >
      <div className="w-full max-w-[480px] bg-white rounded-[16px] p-6 sm:p-7 shadow-2xl relative animate-scale-up text-ink">
        <div className="flex items-start justify-between gap-4 mb-1">
          <div>
            <h2
              id="category-dialog-title"
              className="text-[20px] font-bold text-navy"
            >
              Kelola Kategori Ruang
            </h2>
            <p className="text-[13px] text-slate mt-0.5">
              Tambah atau ubah nama kategori untuk dropdown filter dan formulir ruang.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-[8px] text-slate hover:text-ink hover:bg-slate/10 transition-colors cursor-pointer"
            aria-label="Tutup dialog"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Tambah Kategori */}
        <form onSubmit={handleAddSubmit} className="mt-5 mb-5">
          <label
            htmlFor="new-category-input"
            className="block text-[13px] font-semibold text-ink mb-1.5"
          >
            Tambah kategori baru
          </label>
          <div className="flex items-center gap-2.5">
            <input
              id="new-category-input"
              ref={addInputRef}
              type="text"
              value={newCategoryName}
              onChange={(e) => {
                setNewCategoryName(e.target.value);
                if (addError) setAddError('');
              }}
              placeholder="Contoh: Ruang Seminar"
              className={`flex-1 h-[42px] px-3.5 bg-white border rounded-[10px] text-[14px] text-ink focus:outline-none focus:border-royal-blue focus:ring-[3px] focus:ring-focus-ring ${
                addError ? 'border-danger' : 'border-line'
              }`}
            />
            <button
              type="submit"
              disabled={isAdding}
              className="h-[42px] px-4 bg-royal-blue hover:bg-[#153eb5] text-white font-bold text-[13px] rounded-[10px] transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isAdding ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Plus size={15} />
              )}
              <span>Tambah</span>
            </button>
          </div>
          {addError && (
            <p className="text-danger text-[12px] mt-1 font-medium">{addError}</p>
          )}
        </form>

        {/* Daftar Kategori */}
        <div>
          <p className="text-[12px] font-bold text-slate uppercase tracking-wider mb-2">
            Daftar Kategori ({categories.length})
          </p>
          <div className="border border-line rounded-[12px] divide-y divide-line/80 max-h-64 overflow-y-auto bg-white">
            {categories.map((cat) => {
              const isEditing = editingName === cat;
              return (
                <div
                  key={cat}
                  className="px-3.5 py-2.5 flex flex-col gap-1.5"
                >
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => {
                          setEditValue(e.target.value);
                          if (editError) setEditError('');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSaveEdit(cat);
                          }
                        }}
                        autoFocus
                        className={`flex-1 h-[36px] px-3 bg-white border rounded-[8px] text-[13px] text-ink focus:outline-none focus:border-royal-blue focus:ring-2 focus:ring-focus-ring ${
                          editError ? 'border-danger' : 'border-line'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(cat)}
                        disabled={isSavingEdit}
                        className="w-8 h-8 rounded-[8px] bg-success-bg text-success-text hover:opacity-90 flex items-center justify-center cursor-pointer"
                        title="Simpan perubahan"
                        aria-label="Simpan nama kategori"
                      >
                        {isSavingEdit ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Check size={15} />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={isSavingEdit}
                        className="w-8 h-8 rounded-[8px] border border-line text-slate hover:bg-slate/5 flex items-center justify-center cursor-pointer"
                        title="Batal ubah"
                        aria-label="Batal ubah kategori"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-medium text-ink">
                        {cat}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleStartEdit(cat)}
                        className="w-8 h-8 border border-line rounded-[8px] bg-white text-navy hover:bg-tint hover:text-royal-blue hover:border-royal-blue/40 transition-colors inline-flex items-center justify-center cursor-pointer"
                        title={`Ubah nama kategori ${cat}`}
                        aria-label={`Ubah nama kategori ${cat}`}
                      >
                        <Pencil size={14} />
                      </button>
                    </div>
                  )}
                  {isEditing && editError && (
                    <p className="text-danger text-[12px] font-medium">
                      {editError}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-[42px] px-6 border border-line rounded-[10px] text-ink font-semibold text-[14px] hover:bg-slate/5 transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(dialogContent, document.body)
    : dialogContent;
};

export default SarprasCategoryDialog;
