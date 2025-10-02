import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import MobileNavbar from './MobileNavbar';
import { useAuthStore } from '../../stores/authStore';
import { useTheme } from '../../contexts/ThemeContext';

const MainLayout: React.FC = () => {
  const { isAuthenticated, user, isLoading } = useAuthStore();
  const { isDarkMode } = useTheme();
  const isAdmin = user?.role === 'admin';

  // CRITICAL: Don't render layout if not authenticated - let App.tsx handle redirects
  if (!isAuthenticated) {
    console.log('🚫 MAIN LAYOUT: User not authenticated, rendering outlet only');
    return <Outlet />;
  }

  // CRITICAL: Show loading while user data is being fetched - prevents flash of wrong content
  if (isLoading) {
    console.log('🔄 MAIN LAYOUT: User data loading...');
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // CRITICAL: Don't render layout if user data is not loaded yet
  if (!user) {
    console.log('⚠️ MAIN LAYOUT: User authenticated but no user data, showing loading...');
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading user data...</p>
        </div>
      </div>
    );
  }

  console.log('✅ MAIN LAYOUT: Rendering full layout for user:', user.role, user.email);

  return (
    <div className={`min-h-screen bg-gray-50 flex flex-col ${isDarkMode ? 'dark' : ''}`}>
      {/* Navigation Bar */}
      <Navbar />
      
      <div className="flex flex-1">
        {/* Sidebar for desktop */}
        <Sidebar isAdmin={isAdmin} />
        
        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
      
      {/* Mobile Navigation */}
      <MobileNavbar isAdmin={isAdmin} />
    </div>
  );
};

export default MainLayout;