import React, { useState } from 'react';
import KajurNavbar from '../../components/kajur/KajurNavbar';
import KajurSidebar from '../../components/kajur/KajurSidebar';
import RekapKompetensiContent from '../../components/kajur/RekapKompetensiContent';

const RekapKompetensiPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('rekap');

  return (
    <div className="min-h-screen bg-[#F3F6FB] text-[#0F1B33] font-sans flex flex-col">
      {/* 1. Top Navbar (spans full width of screen) */}
      <KajurNavbar
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
      />

      {/* 2. Main Layout with Sidebar on Left and Content on Right */}
      <div className="flex-1 flex w-full relative">
        {/* Sidebar Component */}
        <KajurSidebar
          isOpen={isSidebarOpen}
          activeMenu={activeMenu}
          onSelectMenu={(menuId) => setActiveMenu(menuId)}
        />

        {/* Main Content Area: Smooth proportional expansion when sidebar collapses */}
        <main className="flex-1 min-w-0 transition-all duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] pl-4 pr-6 sm:pl-6 sm:pr-10 lg:pl-8 lg:pr-12 py-6 sm:py-8 w-full">
          <div className="animate-page-enter">
            <RekapKompetensiContent role="Kajur" />
          </div>
        </main>
      </div>
    </div>
  );
};

export default RekapKompetensiPage;
