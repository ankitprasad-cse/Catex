import { useState, type FormEvent } from 'react';
import { ArrowRight, GraduationCap, ShieldCheck } from 'lucide-react';
import { canteenService, HERO_IMAGE } from '../services/canteenService';
import type { UserRole, UserSession } from '../types/canteen';
import { FoodImage } from './FoodImage';

interface LoginViewProps {
  onLoginSuccess: (session: UserSession) => void;
}

export function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [role, setRole] = useState<UserRole>('student');
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [sinNumber, setSinNumber] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleRoleSwitch = (nextRole: UserRole) => {
    setRole(nextRole);
    setError(null);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (!dob) {
      setError('Please select your date of birth.');
      return;
    }

    if (role === 'student') {
      const cleanedSin = sinNumber.trim().toUpperCase();
      if (!cleanedSin || cleanedSin.length < 4) {
        setError('Please enter a valid SIN Number (e.g., SIN2026042).');
        return;
      }
      const session = canteenService.loginStudent({
        fullName,
        dob,
        sinNumber: cleanedSin,
      });
      onLoginSuccess(session);
      return;
    }

    const session = canteenService.loginAdmin({
      fullName,
      dob,
    });
    onLoginSuccess(session);
  };

  const fillDemoStudent = () => {
    setRole('student');
    setFullName('Rohan Kulkarni');
    setDob('2004-11-22');
    setSinNumber('SIN2026042');
    setError(null);
  };

  const fillDemoAdmin = () => {
    setRole('admin');
    setFullName('Suresh Menon');
    setDob('1986-05-12');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] grid grid-cols-1 lg:grid-cols-12 items-stretch">
      {/* Left Editorial Photography Column */}
      <div className="relative hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between bg-[#1C1917] overflow-hidden">
        <FoodImage
          src={HERO_IMAGE}
          alt="CanteenX dining table with Masala Dosa, Rajma Chawal, Samosas, and Masala Chai"
          className="absolute inset-0 w-full h-full object-cover"
          objectPosition="50% 55%"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/90 via-[#1C1917]/40 to-[#1C1917]/30"
        />

        <div className="relative z-10 p-10 xl:p-12">
          <span className="font-display text-2xl font-extrabold tracking-tight text-[#FAF9F6]">
            Canteen<span className="text-[#F59E0B]">X</span>
          </span>
        </div>

        <div className="relative z-10 p-10 xl:p-12 max-w-xl">
          <p className="text-xs font-medium tracking-wide text-[#FDE68A] mb-3">
            Central Academic Block · Open 8:00 AM – 6:30 PM
          </p>
          <h1 className="font-display text-4xl xl:text-5xl font-bold tracking-tight text-white leading-[1.12] text-balance">
            Fresh campus meals ready when your lecture ends.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#E7E5E4]">
            Skip the lunch-break counter queue. Order steaming dosas, kathi
            rolls, and kulhad chai ahead of time and flash your digital QR
            E-Receipt at pickup.
          </p>

          <div className="mt-8 pt-6 border-t border-white/15 grid grid-cols-3 gap-6 text-white">
            <div>
              <p className="font-mono text-xl font-semibold tabular-nums">27</p>
              <p className="text-xs text-[#D6D3D1] mt-0.5">Fresh daily dishes</p>
            </div>
            <div>
              <p className="font-mono text-xl font-semibold tabular-nums">₹15–₹130</p>
              <p className="text-xs text-[#D6D3D1] mt-0.5">Student pricing</p>
            </div>
            <div>
              <p className="font-mono text-xl font-semibold tabular-nums">Live Sync</p>
              <p className="text-xs text-[#D6D3D1] mt-0.5">Student & Kitchen tabs</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sign-In Column */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14">
        <div className="w-full max-w-md mx-auto">
          <div className="lg:hidden mb-8">
            <span className="font-display text-2xl font-extrabold tracking-tight text-[#1C1917]">
              Canteen<span className="text-[#EA580C]">X</span>
            </span>
            <p className="text-sm text-[#57534E] mt-1">
              College Canteen &amp; Kitchen Portal
            </p>
          </div>

          <div className="mb-7">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
              Sign in to continue
            </h2>
            <p className="text-sm text-[#57534E] mt-1.5">
              Select your portal below. Your session stays active across reloads.
            </p>
          </div>

          {/* Portal Role Segmented Switcher */}
          <div
            role="tablist"
            aria-label="Login Portal Type"
            className="grid grid-cols-2 gap-1 p-1 bg-[#F5F2EC] border border-[#E7E5E4] rounded-lg mb-6"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'student'}
              onClick={() => handleRoleSwitch('student')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 text-sm font-medium rounded-md transition-all whitespace-nowrap cursor-pointer ${
                role === 'student'
                  ? 'bg-white text-[#1C1917] shadow-xs border border-[#E7E5E4]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>Student Login</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'admin'}
              onClick={() => handleRoleSwitch('admin')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 text-sm font-medium rounded-md transition-all whitespace-nowrap cursor-pointer ${
                role === 'admin'
                  ? 'bg-white text-[#1C1917] shadow-xs border border-[#E7E5E4]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Admin / Staff</span>
            </button>
          </div>

          {/* Login Form Card */}
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E7E5E4] rounded-xl p-6 sm:p-7 space-y-5"
            noValidate
          >
            <div>
              <label
                htmlFor="login-fullname"
                className="block text-sm font-medium text-[#1C1917] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="login-fullname"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={
                  role === 'student' ? 'e.g., Rohan Kulkarni' : 'e.g., Suresh Menon'
                }
                className="w-full h-11 px-3.5 rounded-lg border border-[#D6D3D1] bg-white text-[#1C1917] text-sm placeholder:text-[#A8A29E] focus:border-[#EA580C] transition-colors"
                required
              />
            </div>

            <div>
              <label
                htmlFor="login-dob"
                className="block text-sm font-medium text-[#1C1917] mb-1.5"
              >
                Date of Birth
              </label>
              <input
                id="login-dob"
                type="date"
                value={dob}
                max={new Date().toISOString().split('T')[0]}
                onChange={(e) => setDob(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-[#D6D3D1] bg-white text-[#1C1917] text-sm focus:border-[#EA580C] transition-colors font-mono"
                required
              />
            </div>

            {role === 'student' && (
              <div>
                <label
                  htmlFor="login-sin"
                  className="block text-sm font-medium text-[#1C1917] mb-1.5"
                >
                  SIN Number (Student Identification Number)
                </label>
                <input
                  id="login-sin"
                  type="text"
                  value={sinNumber}
                  onChange={(e) => setSinNumber(e.target.value.toUpperCase())}
                  placeholder="e.g., SIN2026042"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#D6D3D1] bg-white text-[#1C1917] text-sm font-mono uppercase placeholder:normal-case placeholder:font-sans placeholder:text-[#A8A29E] focus:border-[#EA580C] transition-colors"
                  required
                />
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="text-sm text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3.5 py-2.5"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-11 px-5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>
                {role === 'student'
                  ? 'Enter Student Canteen'
                  : 'Open Kitchen Admin Console'}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </form>

          {/* Quick Demo Fill Helpers for rapid two-tab testing */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
            <span>Quick demo fill:</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={fillDemoStudent}
                className="font-medium text-[#EA580C] hover:text-[#C2410C] underline underline-offset-2 cursor-pointer whitespace-nowrap"
              >
                Sample Student (SIN2026042)
              </button>
              <span aria-hidden="true" className="text-[#D6D3D1]">
                /
              </span>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="font-medium text-[#1C1917] hover:text-[#EA580C] underline underline-offset-2 cursor-pointer whitespace-nowrap"
              >
                Sample Kitchen Staff
              </button>
            </div>
          </div>

          <p className="mt-6 text-xs text-[#78716C] leading-relaxed">
            Tip: Open this app in two browser tabs—sign in as Student in one tab
            and Admin / Staff in the other—to watch orders and status updates
            sync live.
          </p>
        </div>
      </div>
    </div>
  );
}
