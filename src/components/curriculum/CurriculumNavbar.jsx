import React, { useState, useEffect, useRef } from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NavbarProfileButton from '../common/NavbarProfileButton';
import { getUserInitials } from '../../utils/userDisplay';
import logo from '../../assets/logo.png';

const CurriculumNavbar = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const userName = user?.name || 'Irenessa Rosidin';
  const userNik = user?.nik || user?.nip || '213452';
  const userRole = user?.role === 'KPS' || !user ? 'Kepala Program Studi' : user.role;
  const userProdi = user?.prodi || (user?.jurusan ? `Jurusan ${user.jurusan}` : 'Teknik Informatika');
  const userInitials = getUserInitials(userName, 'KP');

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <header className="w-full bg-[#0A2352] text-white sticky top-0 z-30 border-b border-[#071A3D]">
      <div className="max-w-[1140px] mx-auto h-[74px] px-4 sm:px-8 flex items-center justify-between">
        {/* Brand Left */}
        <div className="flex items-center gap-3.5">
          <img
            src={logo}
            alt="SIAP-PBM Logo"
            className="w-10 h-10 object-contain rounded-xl"
          />
          <div>
            <h1 className="text-[19px] font-bold tracking-tight text-white leading-tight">
              SIAP–PBM
            </h1>
            <p className="text-[12px] text-white/70 font-medium">
              Politeknik Negeri Batam
            </p>
          </div>
        </div>

        {/* Profile Pill Right */}
        <div className="relative" ref={dropdownRef}>
          <NavbarProfileButton
            initials={userInitials}
            isOpen={isOpen}
            onClick={() => setIsOpen(!isOpen)}
          />

          {/* Profile Popover Card */}
          {isOpen && (
            <div
              className="absolute right-0 mt-2.5 w-72 bg-white border border-[#CBD5E1] rounded-[14px] p-5 shadow-xl z-50 animate-scale-up origin-top-right text-[#0F1B33]"
              role="menu"
            >
              <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
                <div className="w-10 h-10 rounded-full bg-[#FFA800] text-[#0A2352] font-extrabold text-sm flex items-center justify-center shrink-0">
                  {userInitials}
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#0A2352] leading-tight">
                    {userName}
                  </h3>
                  <p className="text-[12px] text-gray-500 mt-0.5">NIK: {userNik}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 bg-blue-50 text-[#1B4FD8] font-semibold text-[11px] rounded">
                    {userRole}
                  </span>
                </div>
              </div>

              <div className="py-3 text-[13px] text-gray-600">
                <p className="font-semibold text-gray-800">Unit Kerja</p>
                <p className="mt-0.5">{userProdi}</p>
              </div>

              <div className="pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={logout}
                  className="w-full flex items-center justify-center gap-2 bg-[#FEE4E2] hover:bg-[#FECDCA] text-danger font-semibold py-2.5 px-4 rounded-[10px] text-[14px] transition-colors focus:outline-none focus:ring-2 focus:ring-danger cursor-pointer"
                  role="menuitem"
                >
                  <LogOut size={16} strokeWidth={2.2} />
                  <span>Keluar</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default CurriculumNavbar;
