import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function Layout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-dark-50 flex flex-col font-sans">
      <Navbar
        onToggleSidebar={() => setMobileSidebarOpen((prev) => !prev)}
        isSidebarOpen={mobileSidebarOpen}
      />
      <div className="flex flex-1 relative min-w-0">
        <Sidebar
          mobileOpen={mobileSidebarOpen}
          onClose={() => setMobileSidebarOpen(false)}
        />
        <main className="flex-1 p-3 sm:p-5 md:p-8 overflow-y-auto overflow-x-hidden min-w-0">
          <div className="max-w-7xl mx-auto w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
