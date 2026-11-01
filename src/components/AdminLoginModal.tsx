import React, { useState } from 'react';
import { X, Lock, Mail, Eye, EyeOff, AlertCircle, ShieldAlert } from 'lucide-react';
import { adminLogin } from '../services/api';
import { IngrainLogo } from './IngrainLogo';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [email, setEmail] = useState('kiran@ingrainarchitects.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await adminLogin(email.trim(), password);
      setLoading(false);
      onSuccess();
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Login failed. Please check your credentials.');
    }
  };

  const handleFillDemo = () => {
    setEmail('kiran@ingrainarchitects.com');
    setPassword('Ingrain@Admin2026!');
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#34383B]/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md bg-white rounded-xl shadow-2xl border border-[#E5E7EB] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Card */}
        <div className="bg-white border-b border-[#E5E7EB] px-6 py-5 flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <IngrainLogo height={28} className="h-7 w-auto" />
            <span className="text-xs font-semibold text-[#73777A]">
              Consultant Management Dashboard
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#73777A] hover:text-[#34383B] hover:bg-[#F5F5F4] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-3 bg-[#F5F5F4] border border-[#E5E7EB] rounded-lg text-xs text-[#34383B] flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-semibold text-[#34383B]">Designated Administrator Access</p>
              <p className="text-[#73777A] leading-relaxed">
                Single administrator account: <span className="font-mono text-[#34383B] font-medium">kiran@ingrainarchitects.com</span>
              </p>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{error}</p>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#34383B] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#73777A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#34383B] focus:border-[#FF7900] focus:ring-1 focus:ring-[#FF7900] focus:outline-none transition-all font-mono"
                placeholder="kiran@ingrainarchitects.com"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#34383B]">
                Password
              </label>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#73777A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-10 py-2 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#34383B] focus:border-[#FF7900] focus:ring-1 focus:ring-[#FF7900] focus:outline-none transition-all"
                placeholder="••••••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#73777A] hover:text-[#34383B] p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Primary Orange Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[#FF7900] hover:bg-[#E06B00] active:bg-[#C96000] text-white font-bold text-sm rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Login to Dashboard</span>
              )}
            </button>
          </div>

          <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between text-xs text-[#73777A]">
            <span>Initial Password:</span>
            <button
              type="button"
              onClick={handleFillDemo}
              className="text-[#34383B] font-mono font-medium hover:text-[#FF7900] hover:underline"
            >
              Fill Credentials
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
