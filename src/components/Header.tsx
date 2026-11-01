import React from 'react';
import { IngrainLogo } from './IngrainLogo';
import { ShieldCheck, LogOut, KeyRound, ArrowLeft } from 'lucide-react';

interface HeaderProps {
  isAdmin: boolean;
  adminEmail?: string;
  onOpenLogin: () => void;
  onLogout: () => void;
  onOpenChangePassword?: () => void;
  onSwitchToPublic?: () => void;
  currentView: 'public' | 'admin';
}

export const Header: React.FC<HeaderProps> = ({
  isAdmin,
  adminEmail,
  onOpenLogin,
  onLogout,
  onOpenChangePassword,
  onSwitchToPublic,
  currentView,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#E5E7EB] shadow-2xs">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Left: Simple text-only heading */}
          <div className="flex items-center min-w-0">
            <h1 className="text-base sm:text-lg md:text-xl font-bold tracking-tight text-[#34383B] whitespace-nowrap uppercase select-none">
              INGRAIN CONSULTANT PORTAL
            </h1>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-3 shrink-0">
            {isAdmin ? (
              <div className="flex items-center gap-2.5">
                {currentView === 'admin' ? (
                  <button
                    onClick={onSwitchToPublic}
                    className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-[#34383B] bg-white border border-[#34383B] hover:border-[#FF7900] hover:text-[#FF7900] rounded transition-colors"
                  >
                    <span>View Registration Form</span>
                  </button>
                ) : (
                  <button
                    onClick={onSwitchToPublic}
                    className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-white bg-[#34383B] hover:bg-black rounded transition-colors"
                  >
                    <span>Back to Dashboard</span>
                  </button>
                )}

                <div className="hidden sm:flex items-center text-xs text-[#73777A] border-l border-[#E5E7EB] pl-3 font-mono">
                  <span>{adminEmail}</span>
                </div>

                {onOpenChangePassword && (
                  <button
                    onClick={onOpenChangePassword}
                    title="Change Admin Password"
                    className="px-2.5 py-1.5 text-xs font-medium text-[#73777A] hover:text-[#34383B] hover:bg-[#F5F5F4] rounded border border-transparent hover:border-[#E5E7EB] transition-colors"
                  >
                    Password
                  </button>
                )}

                <button
                  onClick={onLogout}
                  className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-[#34383B] bg-white hover:bg-rose-50 hover:text-rose-600 border border-[#E5E7EB] hover:border-rose-300 rounded transition-colors"
                >
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="inline-flex items-center px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#34383B] bg-white border border-[#34383B] hover:border-[#FF7900] hover:text-[#FF7900] rounded transition-all shadow-2xs"
              >
                <span>Admin Login</span>
              </button>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
