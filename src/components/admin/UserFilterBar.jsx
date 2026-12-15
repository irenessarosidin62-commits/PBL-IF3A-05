import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { FILTER_ROLES, FILTER_JURUSAN, getRoleLabel } from '../../constants/userConstants';

const UserFilterBar = ({
  search,
  onSearchChange,
  selectedRole,
  onRoleChange,
  selectedJurusan = 'Semua Jurusan',
  onJurusanChange
}) => {
  const [localSearch, setLocalSearch] = useState(search);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isJurusanDropdownOpen, setIsJurusanDropdownOpen] = useState(false);
  const roleDropdownRef = useRef(null);
  const jurusanDropdownRef = useRef(null);

  // Debounce search input by 300ms only when local value differs from current prop
  useEffect(() => {
    if (localSearch === search) return;

    const handler = setTimeout(() => {
      onSearchChange(localSearch);
    }, 300);

    return () => clearTimeout(handler);
  }, [localSearch, search, onSearchChange]);

  // Sync external search reset if any
  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  // Handle outside click & escape key
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (roleDropdownRef.current && !roleDropdownRef.current.contains(e.target)) {
        setIsRoleDropdownOpen(false);
      }
      if (jurusanDropdownRef.current && !jurusanDropdownRef.current.contains(e.target)) {
        setIsJurusanDropdownOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsRoleDropdownOpen(false);
        setIsJurusanDropdownOpen(false);
      }
    };

    if (isRoleDropdownOpen || isJurusanDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isRoleDropdownOpen, isJurusanDropdownOpen]);

  return (
    <div className="flex flex-col md:flex-row gap-3.5 mb-6">
      {/* Search Input */}
      <div className="relative flex-1">
        <input
          type="text"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder="Cari nama, NIP/NIK, surel, atau jurusan"
          className="w-full h-[44px] bg-white border border-line rounded-[10px] px-4 text-[14px] text-ink placeholder:text-slate/70 focus:outline-none focus:border-royal-blue focus:ring-[3px] focus:ring-focus-ring transition-shadow"
          aria-label="Cari pengguna"
        />
      </div>

      {/* Role & Jurusan Filter Dropdowns */}
      <div className="flex flex-col sm:flex-row gap-3.5 shrink-0">
        {/* Role Filter Dropdown */}
        <div className="relative shrink-0" ref={roleDropdownRef}>
          <button
            type="button"
            onClick={() => {
              setIsRoleDropdownOpen((prev) => !prev);
              setIsJurusanDropdownOpen(false);
            }}
            className={`w-full sm:w-[220px] h-[44px] bg-white border rounded-[10px] px-4 flex items-center justify-between text-[14px] font-semibold text-ink focus:outline-none focus:ring-[3px] focus:ring-focus-ring transition-all cursor-pointer ${
              isRoleDropdownOpen ? 'border-royal-blue' : 'border-line'
            }`}
            aria-expanded={isRoleDropdownOpen}
            aria-haspopup="listbox"
            aria-label="Filter berdasarkan peran"
          >
            <span className="truncate">
              {selectedRole === 'Semua Peran' ? 'Semua Peran' : getRoleLabel(selectedRole)}
            </span>
            {isRoleDropdownOpen ? (
              <ChevronUp size={18} className="text-ink shrink-0 ml-2" />
            ) : (
              <ChevronDown size={18} className="text-slate shrink-0 ml-2" />
            )}
          </button>

          {isRoleDropdownOpen && (
            <div
              className="absolute right-0 mt-1.5 w-full sm:w-[220px] bg-white border border-line rounded-[12px] p-1.5 shadow-lg z-40 animate-fade-in space-y-1"
              role="listbox"
            >
              {FILTER_ROLES.map((role) => {
                const isSelected = selectedRole === role;
                const label = role === 'Semua Peran' ? 'Semua Peran' : getRoleLabel(role);
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      onRoleChange(role);
                      setIsRoleDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-[14px] rounded-[8px] transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-tint border border-royal-blue text-ink font-semibold'
                        : 'text-slate hover:text-ink hover:bg-slate/5 font-normal border border-transparent'
                    }`}
                    role="option"
                    aria-selected={isSelected}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Jurusan Filter Dropdown */}
        <div className="relative shrink-0" ref={jurusanDropdownRef}>
          <button
            type="button"
            onClick={() => {
              setIsJurusanDropdownOpen((prev) => !prev);
              setIsRoleDropdownOpen(false);
            }}
            className={`w-full sm:w-[210px] h-[44px] bg-white border rounded-[10px] px-4 flex items-center justify-between text-[14px] font-semibold text-ink focus:outline-none focus:ring-[3px] focus:ring-focus-ring transition-all cursor-pointer ${
              isJurusanDropdownOpen ? 'border-royal-blue' : 'border-line'
            }`}
            aria-expanded={isJurusanDropdownOpen}
            aria-haspopup="listbox"
            aria-label="Filter berdasarkan jurusan"
          >
            <span className="truncate">{selectedJurusan}</span>
            {isJurusanDropdownOpen ? (
              <ChevronUp size={18} className="text-ink shrink-0 ml-2" />
            ) : (
              <ChevronDown size={18} className="text-slate shrink-0 ml-2" />
            )}
          </button>

          {isJurusanDropdownOpen && (
            <div
              className="absolute right-0 mt-1.5 w-full sm:w-[210px] bg-white border border-line rounded-[12px] p-1.5 shadow-lg z-40 animate-fade-in space-y-1"
              role="listbox"
            >
              {FILTER_JURUSAN.map((jur) => {
                const isSelected = selectedJurusan === jur;
                return (
                  <button
                    key={jur}
                    type="button"
                    onClick={() => {
                      onJurusanChange?.(jur);
                      setIsJurusanDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-[14px] rounded-[8px] transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-tint border border-royal-blue text-ink font-semibold'
                        : 'text-slate hover:text-ink hover:bg-slate/5 font-normal border border-transparent'
                    }`}
                    role="option"
                    aria-selected={isSelected}
                  >
                    {jur}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserFilterBar;
