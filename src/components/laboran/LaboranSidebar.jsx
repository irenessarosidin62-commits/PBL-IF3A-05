import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Building2, ClipboardList } from 'lucide-react';
import SidebarMenuList from '../common/SidebarMenuList';

const MENU_ITEMS = [
  {
    id: 'sarpras',
    label: 'Sarana dan Prasarana',
    icon: Building2,
    path: '/laboran/sarana-dan-prasarana',
  },
  {
    id: 'kompetensi',
    label: 'Formulir Kompetensi',
    icon: ClipboardList,
    path: '/laboran/formulir-kompetensi',
  },
];

const LaboranSidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleMenuClick = (item) => {
    navigate(item.path);
    if (window.innerWidth < 1024 && onClose) {
      onClose();
    }
  };

  const getIsActive = (itemId) => {
    if (itemId === 'sarpras') {
      return (
        location.pathname.startsWith('/laboran/sarana-dan-prasarana') ||
        location.pathname === '/laboran' ||
        location.pathname.startsWith('/laboran/sarpras')
      );
    }
    if (itemId === 'kompetensi') {
      return (
        location.pathname.startsWith('/laboran/formulir-kompetensi') ||
        location.pathname.startsWith('/laboran/kompetensi')
      );
    }
    return false;
  };

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={`fixed inset-0 top-[74px] bg-black/45 z-30 lg:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar Container: disamakan dengan SekjurSidebar */}
      <aside
        className={`fixed top-[74px] bottom-0 left-0 w-[244px] bg-[#0A2352] text-white z-40 border-r border-white/10 font-sans transition-[transform,opacity] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] select-none ${
          isOpen
            ? 'translate-x-0 opacity-100'
            : '-translate-x-full opacity-0 pointer-events-none'
        }`}
        aria-hidden={!isOpen}
      >
        <SidebarMenuList
          items={MENU_ITEMS}
          getIsActive={getIsActive}
          onItemClick={handleMenuClick}
          ariaLabel="Menu Utama Laboran"
        />
      </aside>
    </>
  );
};

export default LaboranSidebar;
