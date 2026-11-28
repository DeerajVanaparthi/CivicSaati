import React, { useState } from 'react';
import { Lock, Menu, RefreshCw, ShieldCheck } from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import { Sidebar } from './Sidebar';

interface AuthorityLayoutProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const AuthorityLayout: React.FC<AuthorityLayoutProps> = ({
  title,
  subtitle,
  children,
}) => {
  const { officerToken, officerName, loginOfficer, authLoading, authError, refreshAdminData } =
    useCivic();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [email, setEmail] = useState('officer@civicsaathi.gov.in');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    try {
      await loginOfficer(email.trim(), password);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Authentication failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] flex">
      <Sidebar openMobile={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Authority Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-[#E5E2DC] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open authority navigation menu"
              className="lg:hidden p-2 rounded-xl border border-[#E5E2DC] text-[#1C1917] hover:bg-[#F8F7F4]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-[#1C1917] truncate">{title}</h1>
              {subtitle && (
                <p className="hidden sm:block text-xs text-[#57534E] truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {officerToken && (
              <>
                <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#DCFCE7] border border-[#BBF7D0] text-[#15803D] text-xs font-semibold">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{officerName ?? 'Municipal Officer'}</span>
                </span>
                <button
                  type="button"
                  onClick={() => refreshAdminData()}
                  title="Refresh municipal records"
                  aria-label="Refresh municipal records"
                  className="p-2 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-[#334155] hover:border-[#C2410C] transition-colors"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {!officerToken ? (
            <div className="max-w-md mx-auto mt-10 bg-white rounded-3xl border border-[#E5E2DC] border-t-2 border-t-[#C2410C] p-8 shadow-physical">
              <div className="w-12 h-12 rounded-2xl bg-[#FFF7ED] border border-[#FED7AA] text-[#C2410C] flex items-center justify-center mb-4">
                <Lock className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-extrabold text-[#1C1917]">
                Municipal Officer Sign-In
              </h2>
              <p className="mt-1.5 text-sm text-[#57534E]">
                Authenticate with your officer credentials to view assigned complaints, geospatial
                pins, and resolution workflows.
              </p>

              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="officer-email"
                    className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5"
                  >
                    Officer Email
                  </label>
                  <input
                    id="officer-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E2DC] bg-[#F8F7F4] focus:bg-white text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="officer-password"
                    className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5"
                  >
                    Password
                  </label>
                  <input
                    id="officer-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter officer password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E2DC] bg-[#F8F7F4] focus:bg-white text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                  />
                </div>

                {(localError || authError) && (
                  <div
                    role="alert"
                    className="rounded-xl bg-[#FEE2E2] border border-[#FECACA] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]"
                  >
                    {localError || authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-colors"
                >
                  {authLoading ? 'Signing in...' : 'Sign In to Officer Console'}
                </button>
              </form>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
};
