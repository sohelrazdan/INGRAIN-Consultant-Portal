import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { GoogleFormsRegistration } from './components/RegistrationForm/GoogleFormsRegistration';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { AdminLoginModal } from './components/AdminLoginModal';
import { ChangePasswordModal } from './components/Admin/ChangePasswordModal';
import { checkAdminSession, adminLogout } from './services/api';

export default function App() {
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [adminEmail, setAdminEmail] = useState<string>('kiran@ingrainarchitects.com');
  const [currentView, setCurrentView] = useState<'public' | 'admin'>('public');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState<boolean>(false);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);

  // Check existing session
  useEffect(() => {
    async function initAuth() {
      const isAuth = await checkAdminSession();
      if (isAuth) {
        setIsAdmin(true);
        setCurrentView('admin');
      } else {
        setIsAdmin(false);
        setCurrentView('public');
      }
      setCheckingAuth(false);
    }
    initAuth();
  }, []);

  const handleLoginSuccess = () => {
    setIsAdmin(true);
    setCurrentView('admin');
    setIsLoginModalOpen(false);
  };

  const handleLogout = async () => {
    await adminLogout();
    setIsAdmin(false);
    setCurrentView('public');
  };

  const handleSwitchView = () => {
    setCurrentView((prev) => (prev === 'admin' ? 'public' : 'admin'));
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#F5F5F4] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#E5E7EB] border-t-[#FF7900] rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-[#73777A] uppercase tracking-wider">
            Loading INGRAIN – Consultant Registration Portal...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F4] flex flex-col font-sans text-[#34383B] selection:bg-[#FF7900] selection:text-white">
      {/* Top Header */}
      <Header
        isAdmin={isAdmin}
        adminEmail={adminEmail}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
        onOpenChangePassword={() => setIsChangePasswordOpen(true)}
        onSwitchToPublic={handleSwitchView}
        currentView={currentView}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {isAdmin && currentView === 'admin' ? (
          <AdminDashboard adminEmail={adminEmail} />
        ) : (
          <GoogleFormsRegistration />
        )}
      </main>

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccess={handleLoginSuccess}
      />

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
      />
    </div>
  );
}
